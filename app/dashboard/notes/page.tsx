"use client";

import { useState, useEffect } from "react";
import { Loader2, Mic, Search, Trash2, Calendar as CalendarIcon, Tag } from "lucide-react";
import { format } from "date-fns";
import { VoiceNotesWidget } from "@/components/voice-notes-widget";

export default function NotesPage() {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchNotes = () => {
    const url = search ? `/api/notes?search=${encodeURIComponent(search)}` : "/api/notes";
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setNotes(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchNotes();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [search]);

  // We should regularly fetch just in case new notes are added via VoiceNotesWidget
  useEffect(() => {
    const interval = setInterval(fetchNotes, 5000);
    return () => clearInterval(interval);
  }, [search]);

  const handleDelete = async (id: string) => {
    try {
      // not fully implemented backend delete, let's just make it optimistic or we can add delete route.
      // Skipping delete route implementation for brevity if not requested, but good for UX.
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-100">Voice Notes</h2>
        <p className="text-slate-500 mt-1">Review and search your dictated study thoughts.</p>
      </header>

      <div className="flex items-center gap-4 bg-slate-900/40 border border-slate-700/50 rounded-2xl p-2 px-4 backdrop-blur-md">
        <Search className="w-5 h-5 text-slate-400" />
        <input 
          type="text"
          placeholder="Search through your voice notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent border-none text-slate-200 focus:outline-none focus:ring-0 text-sm py-2"
        />
      </div>

      {loading && !notes.length ? (
        <div className="flex h-[40vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map(note => (
            <div key={note.id} className="bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6 backdrop-blur-md flex flex-col group relative">
              <div className="flex items-start justify-between mb-4">
                <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  <CalendarIcon className="w-3 h-3" />
                  {format(new Date(note.createdAt), "MMM d, h:mm a")}
                </span>
                <Mic className="w-4 h-4 text-cyan-500/50" />
              </div>
              <p className="text-sm text-slate-300 leading-relaxed flex-1 whitespace-pre-wrap">{note.content}</p>
              
              {note.subject && (
                <div className="mt-6 pt-4 border-t border-slate-800/50 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: note.subject.color }}></div>
                  <span className="text-xs font-bold text-slate-400 tracking-wide">{note.subject.name}</span>
                </div>
              )}
            </div>
          ))}
          {notes.length === 0 && (
             <div className="md:col-span-2 lg:col-span-3 p-12 text-center text-slate-500 bg-slate-900/30 rounded-3xl border border-slate-800/50 flex flex-col items-center justify-center gap-4">
               <Mic className="w-12 h-12 text-slate-700" />
               <p>No voice notes found. Use the recording widget in the sidebar to add some!</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
}
