"use client";

import { useState, useEffect } from "react";
import { Plus, Loader2, Trash2 } from "lucide-react";

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState("");
  const [color, setColor] = useState("#06b6d4");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/subjects")
      .then(res => res.json())
      .then(data => {
        setSubjects(data);
        setLoading(false);
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setIsSubmitting(true);
    
    try {
      const res = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color })
      });
      const newSub = await res.json();
      setSubjects([newSub, ...subjects]);
      setName("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-100">Subjects</h2>
        <p className="text-slate-500 mt-1">Manage all your academic focuses in one place.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-slate-900/40 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-xl static lg:sticky lg:top-28">
            <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Add Subject</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-widest">Subject Name</label>
                <input
                  type="text"
                  placeholder="e.g. Advanced Calculus"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-widest">Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-10 h-10 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                  <span className="text-xs text-slate-500 font-mono uppercase">{color}</span>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isSubmitting || !name}
                className="w-full py-3 bg-white text-black hover:bg-cyan-50 disabled:opacity-50 font-bold rounded-xl flex items-center justify-center gap-2 transition-all mt-6 shadow-lg shadow-white/10 text-sm"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Create Subject
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjects.map(subject => (
              <div key={subject.id} className="bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6 backdrop-blur-md relative overflow-hidden group">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full shadow-sm" style={{ backgroundColor: subject.color }}></div>
                    <h3 className="text-lg font-bold text-slate-200">{subject.name}</h3>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg">
                     <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="mt-8 space-y-2">
                   <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-500">
                     <span>Progress</span>
                     <span className="text-slate-300">{subject.progress}%</span>
                   </div>
                   <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                     <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${subject.progress}%`, backgroundColor: subject.color }}></div>
                   </div>
                </div>
              </div>
            ))}
            {subjects.length === 0 && (
               <div className="sm:col-span-2 p-12 text-center text-slate-500 bg-slate-900/30 rounded-3xl border border-slate-800/50">
                 No subjects found. Add your first subject to organize your studies.
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
