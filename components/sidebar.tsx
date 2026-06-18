import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { CopyPlus, LayoutDashboard, Calendar, BrainCircuit, Settings, Mic } from "lucide-react";
import { QuickNotesWidget } from "./quick-notes-widget";
import { VoiceNotesWidget } from "./voice-notes-widget";

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[#0A0A0F] border-r border-slate-800 flex flex-col z-20">
      <div className="p-6 h-20 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
        </div>
        <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">FocusFlow</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-slate-800/50 rounded-xl text-cyan-400 border border-slate-700/50">
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">Dashboard</span>
        </Link>
        <Link href="/dashboard/planner" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 transition-all rounded-xl">
          <Calendar className="w-5 h-5" />
          <span className="font-medium">Planner</span>
        </Link>
        <Link href="/dashboard/subjects" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 transition-all rounded-xl">
          <CopyPlus className="w-5 h-5" />
          <span className="font-medium">Subjects</span>
        </Link>
        <Link href="/dashboard/notes" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 transition-all rounded-xl">
          <Mic className="w-5 h-5" />
          <span className="font-medium">Voice Notes</span>
        </Link>
        <Link href="/dashboard/analytics" className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/30 transition-all rounded-xl">
          <BrainCircuit className="w-5 h-5" />
          <span className="font-medium">Analytics</span>
        </Link>
      </nav>

      <div className="mt-auto p-4 overflow-y-auto overflow-x-hidden custom-scrollbar">
        <VoiceNotesWidget />
        <QuickNotesWidget />
        <div className="p-4 rounded-2xl bg-gradient-to-b from-slate-800 to-transparent border border-slate-700/50 mb-4">
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-2">Daily Goal</p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300 font-medium">4h 20m / 6h</span>
            <span className="text-xs text-cyan-400">72%</span>
          </div>
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
            <div className="h-full bg-cyan-500 w-[72%] shadow-[0_0_8px_rgba(6,182,212,0.5)]"></div>
          </div>
        </div>
        <div className="flex justify-between items-center px-4 py-2">
          <UserButton appearance={{ elements: { userButtonAvatarBox: "w-10 h-10 ring-2 ring-slate-800" } }} />
          <Link href="/dashboard/settings" className="p-2 text-slate-400 hover:text-slate-100 rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
