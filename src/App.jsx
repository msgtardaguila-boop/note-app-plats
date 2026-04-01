import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot 
} from "firebase/firestore";
import { Plus, Trash2, Pin } from 'lucide-react';

// --- FIREBASE CONFIGURATION ---
// PAALALA: Palitan ang config na ito ng galing sa iyong Firebase Console
// para gumana ang pag-save ng data sa sarili mong database.
const firebaseConfig = {
  apiKey: "AIzaSyADwlTce5xQXexmHW3ZdkVD7g0pGDkREtA",
  authDomain: "note-app-d02c7.firebaseapp.com",
  projectId: "note-app-d02c7",
  storageBucket: "note-app-d02c7.firebasestorage.app",
  messagingSenderId: "175635778239",
  appId: "1:175635778239:web:e93b9aaefac5a114a8d40a",
  measurementId: "G-KMW4PX7EZS"
};

// Initialize Firebase sa loob ng iisang file para iwas sa "Could not resolve" error
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");

  // Kumuha ng data mula sa Firestore sa real-time
  useEffect(() => {
    // Sinisiguro natin na may valid na projectId bago mag-subscribe
    if (firebaseConfig.projectId === "IYONG_PROJECT_ID") {
      console.warn("Paalala: Hindi pa napapalitan ang Firebase Config sa src/App.jsx");
      return;
    }

    const unsubscribe = onSnapshot(collection(db, "notes"), (snapshot) => {
      const data = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));
      setNotes(data);
    }, (error) => {
      console.error("Firestore Error:", error);
    });

    return () => unsubscribe();
  }, []);

  // Function para magdagdag ng note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      await addDoc(collection(db, "notes"), {
        text: newNote,
        color: ['#fff9c4', '#ffccbc', '#c8e6c9', '#b3e5fc'][Math.floor(Math.random() * 4)],
        createdAt: new Date()
      });
      setNewNote("");
    } catch (err) {
      console.error("Error adding note:", err);
    }
  };

  // Function para magbura ng note
  const handleDelete = async (id) => {
    try {
      await deleteDoc(doc(db, "notes", id));
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-5xl font-black text-amber-900 mb-6 drop-shadow-sm">
            PLAT NOTES
          </h1>
          
          <form onSubmit={handleAddNote} className="flex gap-2 bg-white p-3 rounded-2xl shadow-xl border-2 border-amber-200">
            <input 
              type="text" 
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Ano ang nasa isip mo?..."
              className="flex-1 p-3 outline-none text-lg bg-transparent"
            />
            <button 
              type="submit"
              className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
            >
              <Plus size={24} /> I-save
            </button>
          </form>
        </header>

        <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.length === 0 && (
            <div className="col-span-full text-center py-20 bg-white/50 rounded-3xl border-4 border-dashed border-amber-200">
              <p className="text-amber-800/40 text-xl italic font-medium">Wala pang nakasulat na notes...</p>
            </div>
          )}

          {notes.map((note) => (
            <div 
              key={note.id}
              style={{ backgroundColor: note.color }}
              className="aspect-square p-6 shadow-2xl relative transform -rotate-1 hover:rotate-0 transition-all duration-300 group hover:-translate-y-2"
            >
              {/* Pin design */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-red-600">
                <Pin size={32} fill="currentColor" />
              </div>

              <div className="flex justify-end mb-4">
                <button 
                  onClick={() => handleDelete(note.id)}
                  className="text-black/20 hover:text-red-600 transition-colors p-1"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <p className="text-gray-800 text-xl font-medium leading-relaxed break-words">
                {note.text}
              </p>

              <div className="absolute bottom-4 left-6 text-[10px] font-mono text-black/20">
                REF: {note.id.toUpperCase().slice(0,8)}
              </div>
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}