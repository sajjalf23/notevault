import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

export function useNotes(filters = {}) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getNotes(filters);
      setNotes(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => { load(); }, [load]);

  const createNote = async (body) => {
    const note = await api.createNote(body);
    setNotes((prev) => [note, ...prev]);
    return note;
  };

  const updateNote = async (id, body) => {
    const updated = await api.updateNote(id, body);
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n))
      .sort((a, b) => b.pinned - a.pinned || new Date(b.updated_at) - new Date(a.updated_at)));
    return updated;
  };

  const deleteNote = async (id) => {
    await api.deleteNote(id);
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return { notes, loading, error, reload: load, createNote, updateNote, deleteNote };
}
