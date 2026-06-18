import type {Metadata} from 'next';
import { ClerkProvider } from '@clerk/nextjs';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'FOCUSFLOW - Smart Study Planner',
  description: 'Study smarter. Plan better. Stay ahead.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!clerkPubKey) {
    return (
      <html lang="en" className="dark h-full">
        <body className={`${inter.variable} font-sans bg-[#050507] text-slate-100 min-h-screen h-full flex flex-col overflow-y-auto antialiased`} suppressHydrationWarning>
           <div className="flex flex-col items-center justify-center h-screen p-8 text-center">
             <h1 className="text-3xl font-bold mb-4 text-cyan-400">Authentication Required</h1>
             <p className="text-slate-400 max-w-md">
                Please add <code className="bg-slate-800 px-2 py-1 rounded">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and <code className="bg-slate-800 px-2 py-1 rounded">CLERK_SECRET_KEY</code> to the system environment variables via the Settings menu.
             </p>
           </div>
        </body>
      </html>
    );
  }

  return (
    <ClerkProvider>
      <html lang="en" className="dark h-full">
        <body className={`${inter.variable} font-sans bg-[#050507] text-slate-100 min-h-screen h-full flex flex-col overflow-y-auto antialiased`} suppressHydrationWarning>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
