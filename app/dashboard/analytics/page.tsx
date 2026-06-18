import { getCurrentUser } from "@/lib/current-user";
import prisma from "@/lib/prisma";
import { WeeklyActivityChart } from "@/components/weekly-activity-chart";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const sessions = await prisma.studySession.findMany({
    where: { userId: user.id },
    include: { subject: true },
    orderBy: { createdAt: "asc" }
  });

  const totalMinutes = sessions.reduce((acc, curr) => acc + curr.duration, 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
  const sessionsCount = sessions.length;

  const today = new Date();
  const startOfCurrentWeek = startOfWeek(today, { weekStartsOn: 1 }); // Starts on Monday

  const weeklyData = Array.from({ length: 7 }).map((_, i) => {
    const d = addDays(startOfCurrentWeek, i);
    
    // Sum duration in minutes for this specific day
    const daySessions = sessions.filter(s => isSameDay(new Date(s.createdAt), d));
    const dayMinutes = daySessions.reduce((acc, curr) => acc + curr.duration, 0);
    const dayHours = Math.round((dayMinutes / 60) * 10) / 10;

    return {
      day: format(d, "EEE"),
      hours: dayHours,
      isToday: isSameDay(d, today)
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h2 className="text-3xl font-bold tracking-tight text-slate-100">Analytics</h2>
        <p className="text-slate-500 mt-1">Review your study patterns and performance metrics.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6 backdrop-blur-md">
           <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Total Study Time</h3>
           <p className="text-4xl font-bold text-slate-100 mt-2">{totalHours} <span className="text-xl text-slate-500">hrs</span></p>
        </div>
        <div className="bg-slate-900/30 border border-slate-800/50 rounded-3xl p-6 backdrop-blur-md">
           <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Total Sessions</h3>
           <p className="text-4xl font-bold text-slate-100 mt-2">{sessionsCount}</p>
        </div>
      </div>

      <div className="bg-slate-900/20 border border-slate-800/50 rounded-3xl p-8 backdrop-blur-md w-full">
         <h4 className="text-lg font-bold text-slate-200">Weekly Activity Trend</h4>
         <p className="text-sm text-slate-400 mt-1">Your study hours for each day of the current week.</p>
         
         <WeeklyActivityChart data={weeklyData} />
      </div>
    </div>
  );
}
