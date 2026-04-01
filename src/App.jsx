import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from "firebase/app";
import {
  getFirestore, collection, addDoc, deleteDoc,
  updateDoc, doc, onSnapshot, orderBy, query
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyADwlTce5xQXexmHW3ZdkVD7g0pGDkREtA",
  authDomain: "note-app-d02c7.firebaseapp.com",
  projectId: "note-app-d02c7",
  storageBucket: "note-app-d02c7.firebasestorage.app",
  messagingSenderId: "175635778239",
  appId: "1:175635778239:web:e93b9aaefac5a114a8d40a",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const TAGS = ['Personal', 'Work', 'Ideas', 'Important'];
const TAG_COLORS = {
  Personal: '#c8a97a', Work: '#7a9ec8', Ideas: '#9ac87a', Important: '#c87a7a'
};

function formatDate(ts) {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function NoteCard({ note, onDelete, onEdit, onPin, onTag }) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(note.text);
  const ref = useRef(null);

  useEffect(() => { if (editing && ref.current) ref.current.focus(); }, [editing]);

  const save = async () => {
    if (!editText.trim()) return;
    await onEdit(note.id, editText.trim());
    setEditing(false);
  };
  const cancel = () => { setEditText(note.text); setEditing(false); };

  return (
    <article className={`note ${note.pinned ? 'pinned' : ''}`}>
      {note.pinned && <div className="pin-badge">📌 Pinned</div>}

      <div className="note-head">
        <div>
          {note.tag && (
            <span className="tag" style={{
              background: TAG_COLORS[note.tag] + '22',
              color: TAG_COLORS[note.tag],
              border: `1px solid ${TAG_COLORS[note.tag]}55`
            }}>{note.tag}</span>
          )}
        </div>
        <div className="note-ctrl">
          <button className="ctrl" onClick={() => onPin(note.id, !note.pinned)} title="Pin">
            {note.pinned ? '📌' : '📍'}
          </button>
          <div className="tag-wrap">
            <button className="ctrl" title="Tag">🏷️</button>
            <div className="tag-drop">
              <button onClick={() => onTag(note.id, null)} className="tag-opt">— None</button>
              {TAGS.map(t => (
                <button key={t} onClick={() => onTag(note.id, t)} className="tag-opt"
                  style={{ color: TAG_COLORS[t] }}>{t}</button>
              ))}
            </div>
          </div>
          <button className="ctrl" onClick={() => setEditing(true)} title="Edit">✏️</button>
          <button className="ctrl del" onClick={() => onDelete(note.id)} title="Delete">🗑️</button>
        </div>
      </div>

      <div className="note-body">
        {editing ? (
          <>
            <textarea ref={ref} className="note-edit" value={editText} rows={4}
              onChange={e => setEditText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save(); if (e.key === 'Escape') cancel(); }}
            />
            <div className="edit-row">
              <button className="btn-save" onClick={save}>Save</button>
              <button className="btn-cancel" onClick={cancel}>Cancel</button>
            </div>
          </>
        ) : (
          <p className="note-text" onDoubleClick={() => setEditing(true)}>{note.text}</p>
        )}
      </div>

      <footer className="note-foot">
        <time>{formatDate(note.createdAt)}</time>
        <span className="ccount">{note.text?.length} chars</span>
      </footer>
    </article>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [tag, setTag] = useState('');
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, snap => {
      setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, err => { console.error(err); setLoading(false); });
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim() || text.length > 500) return;
    await addDoc(collection(db, 'notes'), { text: text.trim(), tag: tag || null, pinned: false, createdAt: new Date() });
    setText(''); setTag('');
  };

  const handleDelete = (id) => deleteDoc(doc(db, 'notes', id));
  const handleEdit = (id, t) => updateDoc(doc(db, 'notes', id), { text: t });
  const handlePin = (id, pinned) => updateDoc(doc(db, 'notes', id), { pinned });
  const handleTag = (id, t) => updateDoc(doc(db, 'notes', id), { tag: t });

  let filtered = notes.filter(n =>
    n.text?.toLowerCase().includes(search.toLowerCase()) &&
    (filterTag ? n.tag === filterTag : true)
  );
  if (sortBy === 'oldest') filtered = [...filtered].reverse();
  if (sortBy === 'az') filtered = [...filtered].sort((a, b) => a.text?.localeCompare(b.text));
  if (sortBy === 'pinned') filtered = [...filtered].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div className="app">
      <div className="bg-grad" />
      <div className="wrap">

        <header className="header">
          <div>
            <h1 className="brand">Sean <span>Notes</span></h1>
            <p className="tagline">Your thoughts, your space.</p>
          </div>
          <button className="theme-btn" onClick={() => setDark(!dark)}>
            {dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </header>

        <div className="stats-row">
          <div className="stat"><b>{notes.length}</b><span>Notes</span></div>
          <div className="stat"><b>{notes.filter(n => n.pinned).length}</b><span>Pinned</span></div>
          <div className="stat"><b>{TAGS.filter(t => notes.some(n => n.tag === t)).length}</b><span>Tags Used</span></div>
          <div className="stat"><b>{notes.reduce((a, n) => a + (n.text?.length || 0), 0)}</b><span>Total Chars</span></div>
        </div>

        <form className="compose" onSubmit={handleAdd}>
          <textarea className="compose-ta" rows={3}
            placeholder="What's on your mind, Sean?  (Ctrl+Enter to save)"
            value={text} onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAdd(e); }}
          />
          <div className="compose-foot">
            <div className="compose-left">
              <select className="tag-sel" value={tag} onChange={e => setTag(e.target.value)}>
                <option value="">🏷️ No Tag</option>
                {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <span className={`len ${text.length > 500 ? 'over' : ''}`}>{text.length}/500</span>
            </div>
            <button className="add-btn" type="submit" disabled={!text.trim() || text.length > 500}>
              + Add Note
            </button>
          </div>
        </form>

        <div className="toolbar">
          <div className="search-box">
            <span>🔍</span>
            <input className="search-in" type="text" placeholder="Search…"
              value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="x-btn" onClick={() => setSearch('')}>×</button>}
          </div>
          <div className="tool-right">
            <select className="sel" value={filterTag} onChange={e => setFilterTag(e.target.value)}>
              <option value="">All Tags</option>
              {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="sel" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="az">A → Z</option>
              <option value="pinned">Pinned First</option>
            </select>
          </div>
        </div>

        <div className="results-label">
          {!loading && <span>{filtered.length} {filtered.length === 1 ? 'note' : 'notes'}{search ? ` for "${search}"` : ''}</span>}
        </div>

        <main className="notes">
          {loading && <div className="status"><span className="dot"/><span className="dot"/><span className="dot"/></div>}
          {!loading && filtered.length === 0 && (
            <div className="status">
              <p className="empty">{search ? `Nothing for "${search}"` : 'No notes yet — write something!'}</p>
            </div>
          )}
          {filtered.map((note, i) => (
            <div key={note.id} className="note-row" style={{ animationDelay: `${i * 0.04}s` }}>
              <NoteCard note={note} onDelete={handleDelete} onEdit={handleEdit} onPin={handlePin} onTag={handleTag} />
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}