import React from "react";
import "./NoteCard.css";

function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function NoteCard({ note, isActive, onClick, onPin, onDelete }) {
  const preview = note.content.replace(/\s+/g, " ").trim().slice(0, 120);

  return (
    <article
      className={`note-card ${isActive ? "active" : ""} ${note.pinned ? "pinned" : ""}`}
      onClick={onClick}
    >
      {note.pinned && <span className="pin-marker" title="Pinned">◈</span>}

      <h3 className="note-card-title">{note.title}</h3>

      {preview && (
        <p className="note-card-preview">
          {preview}{note.content.length > 120 ? "…" : ""}
        </p>
      )}

      <div className="note-card-footer">
        <time className="note-card-time">{formatDate(note.updated_at)}</time>

        {note.tags.length > 0 && (
          <div className="note-card-tags">
            {note.tags.slice(0, 3).map((t) => (
              <span key={t.id} className="note-tag">{t.name}</span>
            ))}
            {note.tags.length > 3 && (
              <span className="note-tag muted">+{note.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>

      <div className="note-card-actions" onClick={(e) => e.stopPropagation()}>
        <button
          className={`card-action-btn ${note.pinned ? "active" : ""}`}
          title={note.pinned ? "Unpin" : "Pin"}
          onClick={() => onPin(note)}
        >
          ◈
        </button>
        <button
          className="card-action-btn danger"
          title="Delete"
          onClick={() => onDelete(note)}
        >
          ✕
        </button>
      </div>
    </article>
  );
}
