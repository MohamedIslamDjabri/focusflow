"use client";

import { useState, useEffect } from "react";
import { Loader2, StickyNote } from "lucide-react";

export function QuickNotesWidget() {
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    fetch("/api/users/me")
      .then(res => res.json())
      .then(data => {
        if (data.quickNotes) {
          setNotes(data.quickNotes);
        }
      });
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const timeoutId = setTimeout(() => {
      saveNotes(notes);
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [notes, isClient]);

  const saveNotes = async (content: string) => {
    setSaveStatus("saving");
    try {
      await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quickNotes: content })
      });
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      setSaveStatus("idle");
    }
  };

  if (!isClient) return null;

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800/80 border border-slate-700/50 flex flex-col h-48 mb-4 shadow-lg shadow-black/20 group">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-slate-400">
          <StickyNote className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Quick Notes</h3>
        </div>
        <span className="text-[10px] text-slate-500 font-medium">
          {saveStatus === "saving" && <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />}
          {saveStatus === "saved" && <span className="text-emerald-400">Saved</span>}
        </span>
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Jot down quick thoughts..."
        className="w-full flex-1 bg-transparent resize-none border-none p-0 text-sm text-slate-300 focus:outline-none focus:ring-0 placeholder:text-slate-600 custom-scrollbar"
      />
    </div>
  );
}
