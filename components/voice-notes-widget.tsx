"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Loader2, Save } from "lucide-react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export function VoiceNotesWidget() {
  const [isRecording, setIsRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    fetch("/api/subjects")
      .then(res => res.json())
      .then(data => setSubjects(data));
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(prev => {
            // we will just keep previous complete, and replace interim? 
            // since it continuous, onresult keeps adding
            // It's easier just to take the whole transcript from result string
            let t = "";
            for (let i = 0; i < event.results.length; i++) {
              t += event.results[i][0].transcript;
            }
            return t;
          });
        };

        recognitionRef.current.onend = () => {
          // ensure it stops cleanly
          setIsRecording(false);
        };
      }
    }
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscript("");
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const handleSave = async () => {
    if (!transcript) return;
    
    setIsSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          content: transcript,
          subjectId: selectedSubject || undefined
        })
      });
      if (res.ok) {
        setTranscript("");
        setIsRecording(false);
        setSelectedSubject("");
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800/80 border border-slate-700/50 flex flex-col mb-4 shadow-lg shadow-black/20 group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-slate-400">
          <Mic className={`w-4 h-4 ${isRecording ? "text-red-500 animate-pulse" : "text-cyan-400"}`} />
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Voice Note</h3>
        </div>
        <button 
          onClick={toggleRecording}
          className={`p-1.5 rounded-lg transition-colors ${isRecording ? "bg-red-500/20 text-red-500 hover:bg-red-500/30" : "bg-slate-800 text-slate-400 hover:text-cyan-400"}`}
        >
          {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
        </button>
      </div>

      {transcript && (
        <div className="mb-3">
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/50 rounded-xl p-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500 resize-none h-20 custom-scrollbar"
            placeholder="Edit text..."
          />
        </div>
      )}

      {(transcript || isRecording) && (
        <div className="flex flex-col gap-2 mt-2">
          {subjects.length > 0 && (
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-slate-800/80 border border-slate-700/50 rounded-lg px-2 py-1.5 focus:outline-none focus:border-cyan-500 text-xs text-slate-300 w-full"
            >
              <option value="">No Subject</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving || !transcript}
            className="w-full py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50 font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs"
          >
            {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
            Save Note
          </button>
        </div>
      )}
    </div>
  );
}
