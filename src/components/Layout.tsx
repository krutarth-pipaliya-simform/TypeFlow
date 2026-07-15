import React from 'react';
import { Outlet, Link } from 'react-router';
import { Keyboard, BarChart2, Settings, History } from 'lucide-react';


export function Layout() {
  return (
    <div className="min-h-screen bg-surface-950 text-slate-300 font-sans flex flex-col selection:bg-brand-500/30 selection:text-brand-200 transition-colors duration-300">
      
      {/* Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-8 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:shadow-brand-500/40 transition-all duration-300 group-hover:scale-105">
            <Keyboard className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white group-hover:text-brand-100 transition-colors">
            TypeFlow
          </span>
        </Link>
        
        <nav className="flex items-center gap-2">
          <NavButton to="/" icon={<Keyboard className="w-5 h-5" />} tooltip="Test" />
          <NavButton to="/history" icon={<History className="w-5 h-5" />} tooltip="History" />
          <NavButton to="/results/demo" icon={<BarChart2 className="w-5 h-5" />} tooltip="Analytics" />
          <NavButton to="/settings" icon={<Settings className="w-5 h-5" />} tooltip="Settings" />
        </nav>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 flex flex-col relative z-10">
        <Outlet />
      </main>
      
      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-6 text-center text-sm text-slate-500 flex justify-between items-center">
        <p className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-surface-900 border border-slate-800 rounded-md text-xs font-mono">tab</kbd>
          <span>to restart test</span>
        </p>
        <p>© 2026 TypeFlow. All data stored locally.</p>
      </footer>
      
      {/* Subtle Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-brand-800/10 blur-[100px] rounded-full" />
      </div>
    </div>
  );
}

function NavButton({ to, icon, tooltip }: { to: string; icon: React.ReactNode; tooltip: string }) {
  return (
    <Link 
      to={to}
      className="relative p-3 rounded-xl text-slate-400 hover:text-white hover:bg-surface-900/80 transition-all duration-200 group"
      aria-label={tooltip}
    >
      {icon}
      <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-surface-900 text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-800 pointer-events-none shadow-xl z-50">
        {tooltip}
      </span>
    </Link>
  );
}
