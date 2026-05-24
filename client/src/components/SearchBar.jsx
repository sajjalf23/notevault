import React, { useRef } from "react";
import "./SearchBar.css";

export default function SearchBar({ value, onChange }) {
  const inputRef = useRef(null);

  return (
    <div className="search-wrap">
      <span className="search-icon">⌕</span>
      <input
        ref={inputRef}
        className="search-input"
        placeholder="Search notes…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="search-clear" onClick={() => onChange("")}>
          ✕
        </button>
      )}
    </div>
  );
}
