# ANSWERS.md

## 1. How to run

You’ll need Node.js 18+ and npm installed.

Start the backend first:

```bash
cd server
npm install
npm start
```

Then, in a second terminal, start the frontend:

```bash
cd client
npm install
npm run dev
```

After both are running, open `http://localhost:5173` in your browser.

The app automatically creates `server/notevault.json` the first time data is saved, and the file persists between restarts.

---

## 2. Why I chose this stack

### Backend

* Node.js + Express
* File-based storage using Node’s built-in `fs` module

### Frontend

* React 18 with Vite

### Storage

* A simple JSON file on disk

I wanted something lightweight and easy to run locally. Using the built-in `fs` module meant I didn’t need a database setup or extra persistence dependencies. The JSON file is also easy to inspect and debug manually.

Express felt like the simplest fit for the API. Since the app only needs a handful of routes, adding a larger framework would have introduced extra structure without much benefit.

For the frontend, Vite made development fast and straightforward with almost no configuration.

I intentionally avoided using something like MongoDB. While it would work fine, it also adds unnecessary setup and infrastructure for a small notes app. The data structure here is simple and stable, so a JSON file gives the same practical result with much less overhead.

---

## 3. One important edge case

A key issue I handled was cleaning up note/tag relationships when a note is deleted.

In `server/routes/notes.js`, the DELETE route removes related entries from `db.note_tags`:

```js
// Cascade: remove note_tags
for (const key of Object.keys(db.note_tags)) {
  if (db.note_tags[key].note_id === req.params.id) delete db.note_tags[key];
}
```

Without this cleanup, deleting a note would leave behind orphaned tag references pointing to notes that no longer exist.

That would create inconsistent UI behavior. For example, the tag sidebar could say a tag is used by 3 notes, but clicking it would only return 2 actual notes because one relationship was stale.

Over time those orphaned entries would keep accumulating. Explicitly cascading the delete keeps the tag counts accurate and prevents stale data from building up.

---

## 4. AI usage

I used Claude mainly as a development assistant, not to generate the final architecture blindly.

It helped draft the initial Express CRUD routes, but the first version duplicated tag synchronization logic across multiple endpoints. I refactored that into a reusable `syncTags(db, noteId, tagNames)` helper so both POST and PATCH routes share the same logic.

I also used it to rethink the PATCH update behavior. The original version overwrote all fields every time, which caused issues during autosave flows. For example, updating only the note content could accidentally reset fields like `pinned`.

I changed the implementation so fields are only updated if they were explicitly passed in the request (`!== undefined`), which made partial updates safer and more predictable.

---

## 5. Known limitation

One area that still needs improvement is the autosave behavior in `NoteEditor.jsx`.

Right now, the debounce logic can occasionally capture stale state. For example, if a user edits the title and quickly edits the content before the debounce timer finishes, an older closure may still contain outdated content values.

In practice it works most of the time because the timer resets frequently while typing, but the implementation isn’t fully reliable.

If I had more time, I’d move the editor state into a `useReducer` setup and maintain a single derived `pendingPatch` object. That would let the autosave logic always reference the latest state through a stable ref instead of depending on closure timing.
