import { Settings } from 'lucide-react';
import { useSettingsStore, type CaretStyle, type FontFamily } from '../store/useSettingsStore';

export function SettingsPage() {
  const { caretStyle, fontFamily, smoothCaret, updateSetting } = useSettingsStore();

  return (
    <div className="flex flex-col flex-1 w-full max-w-3xl mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-3xl font-bold text-white flex items-center gap-3">
        <Settings className="text-brand-400" /> Settings
      </h1>

      <div className="flex flex-col space-y-6">
        {/* Caret Style */}
        <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-medium text-slate-200 mb-4">Caret Style</h2>
          <div className="flex gap-4">
            {(['line', 'block', 'underline'] as CaretStyle[]).map((style) => (
              <button
                key={style}
                onClick={() => updateSetting('caretStyle', style)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  caretStyle === style
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/50'
                    : 'bg-surface-950 text-slate-400 border border-slate-800 hover:border-slate-600'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-medium text-slate-200 mb-4">Font Family</h2>
          <div className="flex gap-4">
            {(['mono', 'sans', 'serif'] as FontFamily[]).map((font) => (
              <button
                key={font}
                onClick={() => updateSetting('fontFamily', font)}
                className={`px-4 py-2 rounded-lg capitalize transition-colors ${
                  fontFamily === font
                    ? 'bg-brand-500/20 text-brand-300 border border-brand-500/50'
                    : 'bg-surface-950 text-slate-400 border border-slate-800 hover:border-slate-600'
                }`}
              >
                {font}
              </button>
            ))}
          </div>
        </div>

        {/* Smooth Caret */}
        <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-medium text-slate-200 mb-1">Smooth Caret</h2>
            <p className="text-sm text-slate-400">Animate caret movement between characters</p>
          </div>
          <button
            onClick={() => updateSetting('smoothCaret', !smoothCaret)}
            className={`w-14 h-8 rounded-full p-1 transition-colors ${
              smoothCaret ? 'bg-brand-500' : 'bg-surface-950 border border-slate-800'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-transform ${
                smoothCaret ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
