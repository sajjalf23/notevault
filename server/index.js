const express = require("express");
const cors    = require("cors");
const { load } = require("./db");

const notesRouter = require("./routes/notes");

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api/notes", notesRouter);

app.get("/api/tags", (req, res) => {
  const db = load();
  const counts = {};

  for (const nt of Object.values(db.note_tags)) {
    counts[nt.tag_id] = (counts[nt.tag_id] || 0) + 1;
  }

  const tags = Object.values(db.tags)
    .map((t) => ({ id: t.id, name: t.name, count: counts[t.id] || 0 }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  res.json(tags);
});

app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`NoteVault server → http://localhost:${PORT}`);
  console.log(`Data file → ${require("path").join(__dirname, "notevault.json")}`);
});
