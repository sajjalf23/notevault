import React, { useState, useEffect, useRef, useCallback } from "react";
import "./NoteEditor.css";

const COLORS = [
  { value: "#f5f0e8", label: "Parchment" },
  { value: "#e8f0e8", label: "Sage" },
  { value: "#e8eaf5", label: "Slate" },
  { value: "#f5e8e8", label: "Blush" },
  { value: "#f5f0d8", label: "Wheat" },
  { value: "#1e1c1a", label: "Dark" },
];

function TagInput({ value, onChange }) {
  const [input, setInput] = useState("");

  const add = (raw) => {
    const name = raw.trim().toLowerCase().replace(/\s+/g, "-");
    if (!name || value.includes(name)) return;
    onChange([...value, name]);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(input);
      setInput("");
    }
    if (e.key === "Backspace" && !input && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const remove = (tag) => onChange(value.filter((t) => t !== tag));

  return (
    <div className="tag-input-wrap">
      {value.map((t) => (
        <span key={t} className="tag-pill">
          {t}
          <button type="button" onClick={() => remove(t)} className="tag-pill-remove">×</button>
        </span>
      ))}
      <input
        className="tag-text-input"
        placeholder={value.length === 0 ? "Add tags…" : ""}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => { if (input) { add(input); setInput(""); } }}
      />
    </div>
  );
}

export default function NoteEditor({ note, onSave, onClose, isSaving }) {
  const [title, setTitle] = useState(note?.title || "");
  const [content, setContent] = useState(note?.content || "");
  const [tags, setTags] = useState(note?.tags?.map((t) => t.name) || []);
  const [color, setColor] = useState(note?.color || "#f5f0e8");
  const [dirty, setDirty] = useState(false);

  const titleRef = useRef(null);
  const saveTimer = useRef(null);

  // When a different note is loaded, reset state
  useEffect(() => {
    setTitle(note?.title || "");
    setContent(note?.content || "");
    setTags(note?.tags?.map((t) => t.name) || []);
    setColor(note?.color || "#f5f0e8");
    setDirty(false);
  }, [note?.id]);

  // Focus title on mount for new notes
  useEffect(() => {
    if (!note?.id && titleRef.current) titleRef.current.focus();
  }, [note?.id]);

  const scheduleAutosave = useCallback(() => {
    setDirty(true);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      // only autosave existing notes
      if (note?.id) {
        onSave({ title, content, tags, color }, true);
        setDirty(false);
      }
    }, 1200);
  }, [note?.id, title, content, tags, color, onSave]);

  const handleChange = (field) => (val) => {
    if (field === "title") setTitle(val);
    if (field === "content") setContent(val);
    if (field === "tags") setTags(val);
    if (field === "color") setColor(val);
    setDirty(true);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      if (note?.id) {
        const next = {
          title: field === "title" ? val : title,
          content: field === "content" ? val : content,
          tags: field === "tags" ? val : tags,
          color: field === "color" ? val : color,
        };
        onSave(next, true);
        setDirty(false);
      }
    }, 1200);
  };

  const handleSubmit = () => {
    clearTimeout(saveTimer.current);
    onSave({ title, content, tags, color });
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="editor">
      <div className="editor-topbar">
        <div className="color-picker">
          {COLORS.map((c) => (
            <button
              key={c.value}
              className={`color-swatch ${color === c.value ? "selected" : ""}`}
              style={{ background: c.value }}
              title={c.label}
              onClick={() => handleChange("color")(c.value)}
            />
          ))}
        </div>

        <div className="editor-topbar-right">
          {dirty && <span className="unsaved-dot" title="Unsaved changes" />}
          {note?.id && (
            <span className="word-count">{wordCount} {wordCount === 1 ? "word" : "words"}</span>
          )}
          {onClose && (
            <button className="editor-close-btn" onClick={onClose}>✕</button>
          )}
        </div>
      </div>

      <div className="editor-body">
        <input
          ref={titleRef}
          className="editor-title"
          placeholder="Untitled"
          value={title}
          onChange={(e) => handleChange("title")(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        />

        <TagInput value={tags} onChange={handleChange("tags")} />

        <textarea
          className="editor-content"
          placeholder="Start writing…"
          value={content}
          onChange={(e) => handleChange("content")(e.target.value)}
        />
      </div>

      <div className="editor-footer">
        {note?.id ? (
          <span className="editor-meta">
            {dirty ? "Saving…" : "Saved"} · Updated {new Date(note.updated_at).toLocaleString()}
          </span>
        ) : (
          <span />
        )}
        <button
          className="save-btn"
          onClick={handleSubmit}
          disabled={!title.trim() || isSaving}
        >
          {note?.id ? "Update" : "Create note"}
        </button>
      </div>
    </div>
  );
}
