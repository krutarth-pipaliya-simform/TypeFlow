import { useResultsStore } from '../store/useResultsStore';
import { useTestStore } from '../store/useTestStore';
import { Link, Navigate } from 'react-router';
import { RefreshCw, ChevronRight, BarChart2, Zap, Lightbulb } from 'lucide-react';
import { KeyboardHeatmap } from '../components/KeyboardHeatmap';
import { generateFeedback } from '../utils/feedbackEngine';

export function ResultsPage() {
  const { currentResult } = useResultsStore();

  if (!currentResult) {
    return <Navigate to="/" replace />;
  }

  const sortedMistyped = Object.entries(currentResult.mistypedKeys)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const feedbackList = generateFeedback(currentResult);

  return (
    <div className="flex flex-col flex-1 w-full max-w-5xl mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <h1 className="text-3xl font-bold text-white flex items-center gap-3">
        <BarChart2 className="text-brand-400" /> Session Analytics
      </h1>
      
      {/* Personalized Feedback */}
      <div className="bg-brand-900/30 border border-brand-500/30 rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-brand-100 mb-4 flex items-center gap-2">
          <Lightbulb className="text-brand-400 w-5 h-5" /> Personalized Coaching
        </h2>
        <ul className="space-y-2">
          {feedbackList.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2 text-slate-300">
              <span className="text-brand-400 mt-1">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="WPM" value={currentResult.wpm.toString()} highlight />
        <StatCard title="Accuracy" value={`${currentResult.accuracy}%`} />
        <StatCard title="Raw WPM" value={currentResult.rawWpm.toString()} />
        <StatCard title="Errors" value={currentResult.errorCount.toString()} isError={currentResult.errorCount > 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Most Mistyped Keys */}
        <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
            <Zap className="text-orange-400 w-5 h-5" /> Most Mistyped Keys
          </h2>
          {sortedMistyped.length > 0 ? (
            <div className="space-y-4">
              {sortedMistyped.map(([key, count]) => {
                const maxCount = sortedMistyped[0][1];
                const width = `${(count / maxCount) * 100}%`;
                return (
                  <div key={key} className="flex items-center gap-4">
                    <kbd className="w-8 h-8 flex items-center justify-center bg-surface-950 border border-slate-700 rounded-md font-mono text-sm uppercase text-slate-300">
                      {key === ' ' ? '␣' : key}
                    </kbd>
                    <div className="flex-1 h-3 bg-surface-950 rounded-full overflow-hidden">
                      <div className="h-full bg-orange-500 rounded-full" style={{ width }} />
                    </div>
                    <span className="text-slate-400 font-mono text-sm w-8 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500 italic">Perfect session! No errors made.</p>
          )}
        </div>
        
        {/* Keystrokes Breakdown */}
        <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
           <h2 className="text-xl font-semibold text-slate-200 mb-6">Keystroke Breakdown</h2>
           <div className="flex justify-between items-center py-4 border-b border-slate-800/50">
             <span className="text-slate-400">Total Keystrokes</span>
             <span className="font-mono text-white text-lg">{currentResult.totalKeystrokes}</span>
           </div>
           <div className="flex justify-between items-center py-4 border-b border-slate-800/50">
             <span className="text-slate-400">Correct</span>
             <span className="font-mono text-green-400 text-lg">{currentResult.correctKeystrokes}</span>
           </div>
           <div className="flex justify-between items-center py-4">
             <span className="text-slate-400">Incorrect</span>
             <span className="font-mono text-red-400 text-lg">{currentResult.errorCount}</span>
           </div>
        </div>
      </div>
      
      {/* Interactive Keyboard Heatmap */}
      <div>
        <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
          <Zap className="text-brand-400 w-5 h-5" /> Error Heatmap
        </h2>
        <KeyboardHeatmap />
      </div>
      
      {/* Actions */}
      <div className="flex justify-center pt-8">
        <Link 
          to="/"
          onClick={() => useTestStore.getState().resetTest()}
          className="flex items-center gap-2 px-8 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium transition-colors shadow-lg shadow-brand-500/20 group"
        >
          <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          Next Test
          <ChevronRight className="w-5 h-5 ml-2 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

    </div>
  );
}

function StatCard({ title, value, highlight = false, isError = false }: { title: string, value: string, highlight?: boolean, isError?: boolean }) {
  return (
    <div className={`p-6 rounded-2xl border flex flex-col items-center justify-center text-center ${
      highlight ? 'bg-brand-500/10 border-brand-500/30' : 'bg-surface-900/50 border-slate-800'
    }`}>
      <span className="text-sm font-medium uppercase tracking-widest text-slate-500 mb-2">{title}</span>
      <span className={`text-5xl font-bold font-mono ${
        highlight ? 'text-brand-400' : isError ? 'text-orange-400' : 'text-white'
      }`}>
        {value}
      </span>
    </div>
  );
}
