"use client";

import { useState, useEffect } from "react";
import { Loader2, Save, Download } from "lucide-react";

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [studyGoals, setStudyGoals] = useState("");
  const [theme, setTheme] = useState("dark");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then(res => res.json())
      .then(data => {
        setUser(data);
        setStudyGoals(data.studyGoals || "");
        setTheme(data.theme || "dark");
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studyGoals, theme })
      });
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/export");
      const data = await res.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `study_data_export_${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-100">Settings</h2>
        <p className="text-slate-500 mt-1">Manage your preferences and goals.</p>
      </header>

      <div className="bg-slate-900/40 border border-slate-700/50 rounded-3xl p-8 backdrop-blur-md space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">My Study Goals</label>
          <textarea
             value={studyGoals}
             onChange={(e) => setStudyGoals(e.target.value)}
             className="w-full h-32 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500 text-slate-200 resize-none"
             placeholder="What are you trying to achieve this semester?"
          />
        </div>

        <div>
           <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Theme Preference</label>
           <select 
             value={theme}
             onChange={(e) => setTheme(e.target.value)}
             className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
           >
             <option value="dark">Sophisticated Dark</option>
           </select>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row justify-between gap-4">
           <button 
             onClick={handleExport}
             disabled={exporting}
             className="px-8 py-3 bg-slate-800 text-slate-200 font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:bg-slate-700 shadow-lg text-sm uppercase tracking-widest"
           >
             {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
             Export Data
           </button>
           
           <button 
             onClick={handleSave}
             disabled={saving}
             className="px-8 py-3 bg-white text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:bg-cyan-50 shadow-lg shadow-white/10 text-sm uppercase tracking-widest"
           >
             {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
             Save Changes
           </button>
        </div>
      </div>
    </div>
  );
}
