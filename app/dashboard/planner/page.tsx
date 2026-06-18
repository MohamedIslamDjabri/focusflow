"use client";

import { useState, useEffect } from "react";
import { Plus, Check, Loader2, Trash2, Calendar as CalendarIcon, ListTodo, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";

export default function PlannerPage() {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [filterPriority, setFilterPriority] = useState<string>("ALL");
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [tasks, setTasks] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [category, setCategory] = useState("Reading");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentDate, setCurrentDate] = useState(new Date());

  const STYLES = {
    Reading: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Practice: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    Lecture: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    Review: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    Project: "bg-pink-500/10 text-pink-400 border-pink-500/20"
  } as Record<string, string>;

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then(res => res.json()),
      fetch("/api/subjects").then(res => res.json()),
      fetch("/api/sessions").then(res => res.json())
    ]).then(([tasksData, subjectsData, sessionsData]) => {
      setTasks(tasksData);
      setSubjects(subjectsData);
      setSessions(sessionsData);
      setLoading(false);
    });
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setIsSubmitting(true);
    
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          title, 
          priority, 
          category, 
          subjectId: subjectId || undefined,
          dueDate: dueDate || undefined,
          notes: notes || undefined
        })
      });
      const newTask = await res.json();
      setTasks([newTask, ...tasks]);
      setTitle("");
      setSubjectId("");
      setNotes("");
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "COMPLETED" ? "TODO" : "COMPLETED";
    
    setTasks(tasks.map(t => t.id === id ? { ...t, status: newStatus } : t));

    try {
      await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (error) {
       setTasks(tasks.map(t => t.id === id ? { ...t, status: currentStatus } : t));
    }
  };

  const handleDelete = async (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    try {
      await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    } catch (error) {
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchP = filterPriority === "ALL" || task.priority === filterPriority;
    const matchC = filterCategory === "ALL" || task.category === filterCategory;
    return matchP && matchC;
  });

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>;
  }

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-100">Planner</h2>
          <p className="text-slate-500 mt-1">Organize your study tasks and stay on track.</p>
        </div>
        <div className="flex items-center bg-slate-900/50 p-1 rounded-xl border border-slate-800/50">
          <button 
            onClick={() => setView("list")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${view === "list" ? "bg-slate-800 text-cyan-400" : "text-slate-500 hover:text-slate-300"}`}
          >
            <ListTodo className="w-4 h-4" />
            List
          </button>
          <button 
            onClick={() => setView("calendar")}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${view === "calendar" ? "bg-slate-800 text-cyan-400" : "text-slate-500 hover:text-slate-300"}`}
          >
            <CalendarIcon className="w-4 h-4" />
            Calendar
          </button>
        </div>
      </header>

      {view === "list" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/40 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-md">
              <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Add New Task</h3>
              <form onSubmit={handleCreateTask} className="flex flex-col sm:flex-row gap-4 items-stretch">
                <div className="flex-1 space-y-4">
                  <input
                    type="text"
                    placeholder="What do you need to study?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                  <textarea
                    placeholder="Add specific study details or notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200 resize-none h-20 custom-scrollbar"
                  />
                  <div className="flex flex-col sm:flex-row gap-4">
                    <select
                       value={subjectId}
                       onChange={(e) => setSubjectId(e.target.value)}
                       className="flex-1 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                    >
                      <option value="">No Subject</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <input 
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                    <select
                       value={category}
                       onChange={(e) => setCategory(e.target.value)}
                       className="w-32 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                    >
                      {Object.keys(STYLES).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <select
                       value={priority}
                       onChange={(e) => setPriority(e.target.value)}
                       className="w-32 bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-2.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                </div>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !title}
                  className="px-6 py-4 bg-white text-black hover:bg-cyan-50 disabled:opacity-50 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-white/10"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                </button>
              </form>
            </div>

          <div className="flex items-center justify-between mt-2 mb-4">
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Tasks</h3>
             <div className="flex items-center gap-2">
               <select
                 value={filterCategory}
                 onChange={(e) => setFilterCategory(e.target.value)}
                 className="bg-slate-800/80 border border-slate-700/50 rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500 text-xs text-slate-300"
               >
                 <option value="ALL">All Categories</option>
                 {Object.keys(STYLES).map(cat => (
                   <option key={cat} value={cat}>{cat}</option>
                 ))}
               </select>
               <select
                 value={filterPriority}
                 onChange={(e) => setFilterPriority(e.target.value)}
                 className="bg-slate-800/80 border border-slate-700/50 rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500 text-xs text-slate-300"
               >
                 <option value="ALL">All Priorities</option>
                 <option value="HIGH">High Priority</option>
                 <option value="MEDIUM">Medium Priority</option>
                 <option value="LOW">Low Priority</option>
               </select>
             </div>
          </div>
          
          <div className="space-y-3">
             {filteredTasks.map(task => (
                <div key={task.id} className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all ${task.status === "COMPLETED" ? 'bg-slate-900/20 border-slate-800 opacity-60' : 'bg-slate-800/30 border-slate-700/50'}`}>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleToggleStatus(task.id, task.status)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${task.status === "COMPLETED" ? 'bg-cyan-500 border-cyan-500' : 'border-slate-500 hover:border-cyan-400'}`}
                    >
                      {task.status === "COMPLETED" && <Check className="w-3 h-3 text-[black]" />}
                    </button>
                    <div className="flex-1">
                      <h4 className={`font-medium ${task.status === "COMPLETED" ? 'text-slate-500 line-through' : 'text-slate-200'}`}>{task.title}</h4>
                      {task.notes && (
                        <p className={`text-xs mt-1 line-clamp-2 ${task.status === "COMPLETED" ? 'text-slate-600' : 'text-slate-400'}`}>{task.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {task.category && (
                      <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded border ${STYLES[task.category] || STYLES.Reading}`}>
                        {task.category}
                      </span>
                    )}
                    <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded bg-slate-800 ${task.priority === 'HIGH' ? 'text-orange-400' : task.priority === 'LOW' ? 'text-slate-400' : 'text-blue-400'}`}>
                      {task.priority}
                    </span>
                    <button onClick={() => handleDelete(task.id)} className="p-1.5 text-slate-500 hover:text-red-400 rounded-md hover:bg-red-400/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="p-12 text-center text-slate-500 bg-slate-900/30 rounded-3xl border border-slate-800/50">
                  Your planner is empty. Add a task above to get started.
                </div>
              )}
              {tasks.length > 0 && filteredTasks.length === 0 && (
                <div className="p-12 text-center text-slate-500 bg-slate-900/30 rounded-3xl border border-slate-800/50">
                  No tasks match your current filters.
                </div>
              )}
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-[#0A0A0F] border border-slate-800 rounded-3xl p-6 relative">
             <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-2">Study Sessions</h3>
             <p className="text-sm text-slate-500 mb-6 font-medium">Log your focused time to build a streak and track your progress.</p>
             
             <Link href="/dashboard/analytics" className="w-full flex items-center justify-center py-3 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl font-bold uppercase tracking-widest text-xs transition-all">
               View Analytics
             </Link>
           </div>
        </div>
      </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-700/50 rounded-3xl p-6 backdrop-blur-md">
           <div className="flex items-center justify-between mb-6">
             <h3 className="text-xl font-bold text-slate-100">{format(currentDate, "MMMM yyyy")}</h3>
             <div className="flex gap-2">
               <button onClick={prevMonth} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-slate-300"><ChevronLeft className="w-5 h-5"/></button>
               <button onClick={nextMonth} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-slate-300"><ChevronRight className="w-5 h-5"/></button>
             </div>
           </div>

           <div className="grid grid-cols-7 gap-px bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700/50">
             {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
               <div key={day} className="bg-slate-900/80 p-3 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                 {day}
               </div>
             ))}
             {calendarDays.map((day, idx) => {
               const dayTasks = tasks.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), day));
               const daySessions = sessions.filter(s => isSameDay(new Date(s.createdAt), day));
               const isCurrentMonth = isSameMonth(day, currentDate);
               const isToday = isSameDay(day, new Date());

               return (
                 <div key={idx} className={`min-h-[120px] p-2 bg-slate-900/40 transition-colors hover:bg-slate-800/40 ${!isCurrentMonth ? 'opacity-40' : ''}`}>
                   <div className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mb-2 ${isToday ? 'bg-cyan-500 text-black' : 'text-slate-400'}`}>
                     {format(day, "d")}
                   </div>
                   <div className="space-y-1">
                     {daySessions.map(s => (
                       <div key={s.id} className="px-2 py-1 text-[10px] rounded bg-purple-500/10 border border-purple-500/20 text-purple-400 truncate">
                         {s.duration}m ({s.subject?.name || 'Session'})
                       </div>
                     ))}
                     {dayTasks.map(t => (
                       <div key={t.id} className={`px-2 py-1 text-[10px] rounded border truncate ${t.status === 'COMPLETED' ? 'bg-slate-800 border-slate-700 text-slate-500 line-through' : STYLES[t.category as string] || STYLES.Reading}`}>
                         {t.title}
                       </div>
                     ))}
                   </div>
                 </div>
               );
             })}
           </div>
        </div>
      )}
    </div>
  );
}
