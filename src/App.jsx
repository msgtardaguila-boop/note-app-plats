import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  onSnapshot,
  orderBy,
  query
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyADwlTce5xQXexmHW3ZdkVD7g0pGDkREtA",
  authDomain: "note-app-d02c7.firebaseapp.com",
  projectId: "note-app-d02c7",
  storageBucket: "note-app-d02c7.firebasestorage.app",
  messagingSenderId: "175635778239",
  appId: "1:175635778239:web:e93b9aaefac5a114a8d40a",
  measurementId: "G-KMW4PX7EZS"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function formatDate(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function NoteCard({ note, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(note.text);
  const ref = useRef(null);

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      const len = ref.current.value.length;
      ref.current.setSelectionRange(len, len);
    }
  }, [editing]);

  const save = async () => {
    if (!editText.trim()) return;
    await onEdit(note.id, editText.trim());
    setEditing(false);
  };

  const cancel = () => { setEditText(note.text); setEditing(false); };

  return (
    <article className="note">
      <div className="note-lines" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="note-line" />)}
      </div>

      <div className="note-body">
        {editing ? (
          <>
            <textarea
              ref={ref}
              className="note-edit"
              value={editText}
              onChange={e => setEditText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save();
                if (e.key === 'Escape') cancel();
              }}
              rows={4}
            />
            <div className="note-edit-actions">
              <button className="btn-save" onClick={save}>Save</button>
              <button className="btn-cancel" onClick={cancel}>Cancel</button>
            </div>
          </>
        ) : (
          <p className="note-text" onDoubleClick={() => setEditing(true)}>
            {note.text}
          </p>
        )}
      </div>

      <footer className="note-footer">
        <time className="note-time">{formatDate(note.createdAt)}</time>
        <div className="note-actions">
          <button className="action-btn" onClick={() => setEditing(true)} title="Edit">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button className="action-btn delete" onClick={() => onDelete(note.id)} title="Delete">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      </footer>
    </article>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const inputRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, snap => {
      setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, err => { console.error(err); setLoading(false); });
    return () => unsub();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await addDoc(collection(db, 'notes'), { text: text.trim(), createdAt: new Date() });
    setText('');
    inputRef.current?.focus();
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, 'notes', id));
  };

  const handleEdit = async (id, newText) => {
    await updateDoc(doc(db, 'notes', id), { text: newText });
  };

  const filtered = notes.filter(n =>
    n.text?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <div className="grain" aria-hidden="true" />

      <div className="wrap">
        <header className="header">
          <div className="header-left">
            <h1 className="brand">notes.</h1>
            <span className="count">{notes.length} total</span>
          </div>
          <div className="search-box">
            <svg className="search-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-input"
              type="text"
              placeholder="Search…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>×</button>
            )}
          </div>
        </header>

        <form className="compose" onSubmit={handleAdd}>
          <div className="compose-paper">
            <div className="compose-lines" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="note-line" />)}
            </div>
            <input
              ref={inputRef}
              className="compose-input"
              type="text"
              placeholder="Write a new note…"
              value={text}
              onChange={e => setText(e.target.value)}
            />
          </div>
          <button className="compose-btn" type="submit" disabled={!text.trim()}>
            Add
          </button>
        </form>

        <main className="notes">
          {loading && (
            <div className="status">
              <span className="dot" /><span className="dot" /><span className="dot" />
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="status">
              <p className="empty">
                {search ? `Nothing found for "${search}"` : 'No notes yet — write something.'}
              </p>
            </div>
          )}

          {filtered.map((note, i) => (
            <div key={note.id} className="note-row" style={{ animationDelay: `${i * 0.04}s` }}>
              <NoteCard note={note} onDelete={handleDelete} onEdit={handleEdit} />
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}