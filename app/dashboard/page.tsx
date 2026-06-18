import { getCurrentUser } from "@/lib/current-user";
import prisma from "@/lib/prisma";
import { BrainCircuit, CheckCircle2, Clock, Flame } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  
  if (!user) {
    return null; // Will redirect via layout
  }

  const subjectsCount = await prisma.subject.count({ where: { userId: user.id } });
  const pendingTasks = await prisma.task.count({ where: { userId: user.id, status: { not: "COMPLETED" } } });
  
  const sessions = await prisma.studySession.findMany({ where: { userId: user.id } });
  const totalMinutes = sessions.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

  const activeTasks = await prisma.task.findMany({
    where: { userId: user.id, status: { not: "COMPLETED" } },
    take: 5,
    orderBy: { priority: "desc" },
    include: { subject: true }
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-100">Overview</h2>
          <p className="text-slate-500 mt-1">Here&apos;s your study overview for today.</p>
        </div>
        <Link href="/dashboard/planner" className="px-6 py-2.5 bg-white text-black font-bold rounded-xl hover:bg-cyan-50 transition-colors shadow-lg shadow-white/10">
          New Plan
        </Link>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
            <CheckCircle2 className="w-12 h-12 text-cyan-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Pending Tasks</h3>
          <p className="text-4xl font-bold mt-2 text-slate-100">{pendingTasks}</p>
        </div>
        
        <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
            <Clock className="w-12 h-12 text-blue-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Study Hours</h3>
          <p className="text-4xl font-bold mt-2 text-slate-100">{totalHours}h</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
            <Flame className="w-12 h-12 text-orange-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Current Streak</h3>
          <p className="text-4xl font-bold mt-2 text-slate-100">3 Days</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-800/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
            <BrainCircuit className="w-12 h-12 text-violet-400" />
          </div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Subjects Focused</h3>
          <p className="text-4xl font-bold mt-2 text-slate-100">{subjectsCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-slate-100">Priority Tasks</h3>
            <Link href="/dashboard/planner" className="text-sm font-medium text-cyan-400 hover:text-cyan-300">View All</Link>
          </div>
          
          <div className="space-y-3">
            {activeTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-slate-900/30 rounded-2xl border border-slate-800/50">
                No active tasks. You&apos;re all caught up!
              </div>
            ) : (
              activeTasks.map(task => (
                <div key={task.id} className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-cyan-400"></div>
                    <div>
                      <h4 className="font-medium text-slate-200">{task.title}</h4>
                      {task.subject && (
                        <p className="text-xs text-slate-500 mt-1">{task.subject.name}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {task.category && (
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-widest ${
                         {
                           Reading: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                           Practice: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                           Lecture: "bg-purple-500/10 text-purple-400 border-purple-500/20",
                           Review: "bg-orange-500/10 text-orange-400 border-orange-500/20",
                           Project: "bg-pink-500/10 text-pink-400 border-pink-500/20"
                         }[task.category] || "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      }`}>
                        {task.category}
                      </span>
                    )}
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-medium text-slate-400">
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-2 mb-6">
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Smart Insights</h3>
            </div>
            
            <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 mb-4">
               <h4 className="text-sm text-cyan-100 font-medium mb-1">Recommendation</h4>
               <p className="text-xs text-slate-400 leading-relaxed mb-4">
                 You haven&apos;t logged any hours for &quot;Mathematics&quot; this week. Consider scheduling a 45-minute focused session today to maintain steady progress.
               </p>
               <button className="w-full py-3 bg-[#0A0A0F] hover:bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-300 font-bold uppercase tracking-widest transition-all">
                 Schedule Session
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
