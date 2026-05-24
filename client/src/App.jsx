import React, { useState, useEffect, useMemo, useRef } from "react";
import Sidebar from "./components/Sidebar";
import NoteCard from "./components/NoteCard";
import NoteEditor from "./components/NoteEditor";
import SearchBar from "./components/SearchBar";
import ConfirmDialog from "./components/ConfirmDialog";
import { useNotes } from "./hooks/useNotes";
import { useTags } from "./hooks/useTags";
import "./App.css";

export default function App() {
  const [activeTag, setActiveTag] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchTimer = useRef(null);

  const [selectedNote, setSelectedNote] = useState(null); 
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Debounce search
  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(searchTimer.current);
  }, [search]);

  const filters = useMemo(() => {
    const f = {};
    if (debouncedSearch) f.q = debouncedSearch;
    if (activeTag) f.tag = activeTag;
    return f;
  }, [debouncedSearch, activeTag]);

  const { notes, loading, error, createNote, updateNote, deleteNote } = useNotes(filters);
  const { tags, refresh: refreshTags } = useTags();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleNewNote = () => {
    setSelectedNote("new");
  };

  const handleSelectNote = (note) => {
    setSelectedNote(note);
  };

  const handleSave = async (body, isAutosave = false) => {
    if (!isAutosave) setIsSaving(true);
    try {
      if (selectedNote === "new") {
        const created = await createNote(body);
        setSelectedNote(created);
        refreshTags();
        if (!isAutosave) showToast("Note created");
      } else if (selectedNote?.id) {
        const updated = await updateNote(selectedNote.id, body);
        setSelectedNote(updated);
        refreshTags();
        if (!isAutosave) showToast("Note updated");
      }
    } catch (e) {
      showToast("Error: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePin = async (note) => {
    try {
      const updated = await updateNote(note.id, { pinned: !note.pinned });
      if (selectedNote?.id === note.id) setSelectedNote(updated);
      showToast(updated.pinned ? "Note pinned" : "Note unpinned");
    } catch (e) {
      showToast("Error: " + e.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    try {
      await deleteNote(confirmDelete.id);
      if (selectedNote?.id === confirmDelete.id) setSelectedNote(null);
      refreshTags();
      showToast("Note deleted");
    } catch (e) {
      showToast("Error: " + e.message);
    } finally {
      setConfirmDelete(null);
    }
  };

  const handleTagClick = (tag) => {
    setActiveTag(tag);
    setSearch("");
    setSelectedNote(null);
  };

  const isEmpty = !loading && notes.length === 0;

  return (
    <div className="app">
      <Sidebar
        tags={tags}
        activeTag={activeTag}
        onTagClick={handleTagClick}
        onNewNote={handleNewNote}
        noteCount={notes.length}
      />

      <div className="list-panel">
        <div className="list-header">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="list-scroll">
          {loading && (
            <div className="list-status">
              <span className="status-spinner" />
              Loading…
            </div>
          )}

          {error && (
            <div className="list-status error">
              Could not reach server.<br />
              <small>Make sure the server is running on port 3001.</small>
            </div>
          )}

          {isEmpty && !loading && !error && (
            <div className="list-empty">
              {search || activeTag ? (
                <>No notes match your filter.</>
              ) : (
                <>Nothing here yet.<br />Create your first note.</>
              )}
            </div>
          )}

          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              isActive={selectedNote?.id === note.id}
              onClick={() => handleSelectNote(note)}
              onPin={handlePin}
              onDelete={(n) => setConfirmDelete(n)}
            />
          ))}
        </div>
      </div>

      <div className="editor-panel">
        {selectedNote ? (
          <NoteEditor
            key={selectedNote === "new" ? "new" : selectedNote.id}
            note={selectedNote === "new" ? null : selectedNote}
            onSave={handleSave}
            onClose={() => setSelectedNote(null)}
            isSaving={isSaving}
          />
        ) : (
          <div className="editor-placeholder">
            <div className="placeholder-inner">
              <span className="placeholder-icon">◈</span>
              <p className="placeholder-title">Select a note</p>
              <p className="placeholder-sub">or create a new one to get started</p>
              <button className="placeholder-btn" onClick={handleNewNote}>
                + New Note
              </button>
            </div>
          </div>
        )}
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete note?"
          message={`"${confirmDelete.title}" will be permanently deleted.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {toast && (
        <div className="toast" key={toast}>
          {toast}
        </div>
      )}
    </div>
  );
}
