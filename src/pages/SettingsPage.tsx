import { Settings } from 'lucide-react';

export function SettingsPage() {
  return (
    <div className="flex flex-col flex-1 w-full max-w-5xl mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold text-white flex items-center gap-3">
        <Settings className="text-brand-400" /> Settings
      </h1>
      
      <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 py-24">
        <Settings className="w-12 h-12 text-slate-700 mx-auto mb-4 animate-[spin_4s_linear_infinite]" />
        <h2 className="text-xl font-medium text-slate-200 mb-2">Settings coming soon</h2>
        <p>This feature is planned for a future update. You'll be able to customize themes, caret styles, and typing behavior.</p>
      </div>
    </div>
  );
}
