import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';

export default async function LandingPage() {
  const { userId } = await auth();

  return (
    <div className="flex h-screen w-full bg-[#050507] text-slate-100 font-sans overflow-hidden flex-col relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-600/5 blur-[100px] rounded-full pointer-events-none"></div>

      <header className="h-20 flex items-center justify-between px-8 border-b border-slate-800/50 backdrop-blur-md bg-[#050507]/60 z-20">
        <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          FocusFlow
        </h1>
        <nav>
          {userId ? (
            <Link href="/dashboard" className="px-6 py-2 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 rounded-xl text-sm font-medium transition-all backdrop-blur-md text-cyan-400">
              Go to Dashboard
            </Link>
          ) : (
             <div className="flex items-center gap-4">
              <Link href="/sign-in" className="text-sm font-medium text-slate-400 hover:text-slate-100 transition-colors">Sign In</Link>
              <Link href="/sign-up" className="px-6 py-2 bg-white text-black rounded-xl text-sm font-bold transition-all shadow-lg shadow-white/10 hover:bg-cyan-50">
                Get Started
              </Link>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1 relative z-10 flex flex-col items-center justify-center text-center px-6 pt-10 pb-32">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700/50 text-xs font-medium text-cyan-400 mb-8 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
          AI-Powered Study Planning
        </div>
        <h2 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 max-w-4xl bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
          Study smarter.<br />Plan better.<br /><span className="text-cyan-400">Stay ahead.</span>
        </h2>
        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl leading-relaxed">
          FocusFlow is a premium study planner that organizes your tasks, schedules sessions, and gives you smart, data-driven suggestions to optimize your productivity.
        </p>
        <div className="flex items-center gap-4">
          <Link href={userId ? "/dashboard" : "/sign-up"} className="px-8 py-4 bg-white hover:bg-cyan-50 text-black rounded-xl font-bold text-lg transition-all shadow-lg shadow-white/10">
            {userId ? "Enter Workspace" : "Start Planning for Free"}
          </Link>
        </div>
      </main>
    </div>
  );
}
