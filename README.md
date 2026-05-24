# NoteVault

A persistent notes app with tagging, search, and pin support. Built with React + Vite on the front end and Node.js + Express + SQLite on the back end.

## Requirements

- Node.js 18+
- npm

## Running locally

### 1. Start the server

```bash
cd server
npm install
npm start
```

Server runs on **http://localhost:3001**. A `notevault.db` file is created automatically in `server/` on first run.

### 2. Start the client (new terminal)

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## Features

- Create, view, update, and delete notes — data survives restarts
- Tag notes and filter by tag in the sidebar
- Full-text search across title and content
- Pin important notes to the top
- Color-code notes (6 swatches)
- Autosave while editing existing notes
- Word count in the editor

## Stack

- **Server**: Node.js, Express, better-sqlite3
- **Client**: React 18, Vite, vanilla CSS
- **Storage**: SQLite via `better-sqlite3` (single file, zero config)
