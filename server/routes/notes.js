const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { load, save } = require("../db");

const router = express.Router();


function getNoteTags(db, noteId) {
  const tagIds = Object.values(db.note_tags)
    .filter((nt) => nt.note_id === noteId)
    .map((nt) => nt.tag_id);
  return tagIds
    .map((tid) => db.tags[tid])
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function formatNote(db, note) {
  return { ...note, pinned: !!note.pinned, tags: getNoteTags(db, note.id) };
}

function upsertTag(db, name) {
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) return null;
  const existing = Object.values(db.tags).find(
    (t) => t.name.toLowerCase() === trimmed
  );
  if (existing) return existing;
  const id = uuidv4();
  db.tags[id] = { id, name: trimmed };
  return db.tags[id];
}

function syncTags(db, noteId, tagNames = []) {
  // Remove existing note_tags for this note
  for (const key of Object.keys(db.note_tags)) {
    if (db.note_tags[key].note_id === noteId) delete db.note_tags[key];
  }
  for (const name of tagNames) {
    const tag = upsertTag(db, name);
    if (tag) {
      const key = `${noteId}:${tag.id}`;
      db.note_tags[key] = { note_id: noteId, tag_id: tag.id };
    }
  }
}

function sortedNotes(db) {
  return Object.values(db.notes).sort((a, b) => {
    if (b.pinned !== a.pinned) return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    return new Date(b.updated_at) - new Date(a.updated_at);
  });
}


// GET /api/notes
router.get("/", (req, res) => {
  const { q, tag } = req.query;
  const db = load();

  let notes = sortedNotes(db);

  if (q) {
    const lower = q.toLowerCase();
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(lower) ||
        n.content.toLowerCase().includes(lower)
    );
  }

  if (tag) {
    const tagObj = Object.values(db.tags).find(
      (t) => t.name.toLowerCase() === tag.toLowerCase()
    );
    if (!tagObj) {
      return res.json([]);
    }
    notes = notes.filter((n) =>
      Object.values(db.note_tags).some(
        (nt) => nt.note_id === n.id && nt.tag_id === tagObj.id
      )
    );
  }

  res.json(notes.map((n) => formatNote(db, n)));
});

router.get("/:id", (req, res) => {
  const db = load();
  const note = db.notes[req.params.id];
  if (!note) return res.status(404).json({ error: "Note not found" });
  res.json(formatNote(db, note));
});

router.post("/", (req, res) => {
  const { title, content = "", color = "#f5f0e8", tags = [] } = req.body;
  if (!title || !title.trim())
    return res.status(400).json({ error: "Title is required" });

  const db = load();
  const id = uuidv4();
  const now = new Date().toISOString();

  db.notes[id] = { id, title: title.trim(), content, color, pinned: false, created_at: now, updated_at: now };
  syncTags(db, id, tags);
  save(db);

  res.status(201).json(formatNote(db, db.notes[id]));
});

router.patch("/:id", (req, res) => {
  const db = load();
  const note = db.notes[req.params.id];
  if (!note) return res.status(404).json({ error: "Note not found" });

  const { title, content, color, pinned, tags } = req.body;

  if (title !== undefined) {
    if (!title.trim()) return res.status(400).json({ error: "Title cannot be empty" });
    note.title = title.trim();
  }
  if (content !== undefined) note.content = content;
  if (color !== undefined) note.color = color;
  if (pinned !== undefined) note.pinned = !!pinned;
  note.updated_at = new Date().toISOString();

  if (tags !== undefined) syncTags(db, req.params.id, tags);

  save(db);
  res.json(formatNote(db, db.notes[req.params.id]));
});

// DELETE /api/notes/:id
router.delete("/:id", (req, res) => {
  const db = load();
  if (!db.notes[req.params.id])
    return res.status(404).json({ error: "Note not found" });

  delete db.notes[req.params.id];

  // Cascade: remove note_tags
  for (const key of Object.keys(db.note_tags)) {
    if (db.note_tags[key].note_id === req.params.id) delete db.note_tags[key];
  }

  save(db);
  res.status(204).end();
});

module.exports = router;
