import React from "react";
import "./Sidebar.css";

export default function Sidebar({ tags, activeTag, onTagClick, onNewNote, noteCount }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">◈</span>
        <span className="brand-name">NoteVault</span>
      </div>

      <button className="new-btn" onClick={onNewNote}>
        <span className="new-btn-plus">+</span>
        New Note
      </button>

      <nav className="sidebar-nav">
        <button
          className={`nav-item ${activeTag === null ? "active" : ""}`}
          onClick={() => onTagClick(null)}
        >
          <span className="nav-icon">⊞</span>
          All notes
          <span className="nav-count">{noteCount}</span>
        </button>
      </nav>

      {tags.length > 0 && (
        <div className="tag-section">
          <p className="tag-section-label">Tags</p>
          {tags.map((t) => (
            <button
              key={t.id}
              className={`nav-item tag-item ${activeTag === t.name ? "active" : ""}`}
              onClick={() => onTagClick(t.name)}
            >
              <span className="tag-dot" />
              {t.name}
              <span className="nav-count">{t.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="sidebar-footer">
        <span className="footer-hint">Persists on restart ✦</span>
      </div>
    </aside>
  );
}
