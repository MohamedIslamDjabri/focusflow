import Sidebar from "@/components/sidebar";
import { getCurrentUser } from "@/lib/current-user";
import { redirect } from "next/navigation";
import { PomodoroTimer } from "@/components/pomodoro-timer";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 flex overflow-hidden">
      <Sidebar />
      <main className="flex-1 ml-64 flex flex-col relative h-full overflow-y-auto">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>
        
        <header className="h-20 flex items-center justify-between px-8 border-b border-slate-800/50 backdrop-blur-md bg-[#050507]/60 sticky top-0 z-20">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Workspace</h2>
            <p className="text-xs text-slate-500">Your study planner and tracker</p>
          </div>
          <div className="flex flex-col text-right">
             <p className="text-sm font-semibold text-slate-200">{user.firstName} {user.lastName}</p>
          </div>
        </header>
        
        <div className="relative z-10 w-full p-8 flex-1">
          {children}
        </div>
        <PomodoroTimer />
      </main>
    </div>
  );
}
