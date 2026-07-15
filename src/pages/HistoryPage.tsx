import { useEffect, useMemo } from 'react';
import { useHistoryStore } from '../store/useHistoryStore';
import { History, TrendingUp, Trash2, Keyboard } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { KeyboardHeatmap } from '../components/KeyboardHeatmap';

export function HistoryPage() {
  const { sessions, loadHistory, clearHistory } = useHistoryStore();

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const chartData = [...sessions].reverse().map((s, idx) => ({
    name: `Session ${idx + 1}`,
    wpm: s.wpm,
    accuracy: s.accuracy,
    date: new Date(s.timestamp).toLocaleDateString(),
  }));

  const accumulatedMistypedKeys = useMemo(() => {
    const result: Record<string, number> = {};
    sessions.forEach((s) => {
      if (s.mistypedKeys) {
        Object.entries(s.mistypedKeys).forEach(([key, count]) => {
          result[key] = (result[key] || 0) + count;
        });
      }
    });
    return result;
  }, [sessions]);

  return (
    <div className="flex flex-col flex-1 w-full max-w-5xl mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <History className="text-brand-400" /> Session History
        </h1>
        {sessions.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear your session history?')) {
                clearHistory();
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg transition-colors text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" /> Clear History
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="text-slate-500 text-center py-20 bg-surface-900/30 border border-slate-800 rounded-2xl">
          No sessions recorded yet. Go take a test!
        </div>
      ) : (
        <>
          {/* Accumulated Analytics Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">
                Total Tests
              </span>
              <span className="text-4xl font-bold text-brand-300">{sessions.length}</span>
            </div>
            <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">
                Highest WPM
              </span>
              <span className="text-4xl font-bold text-brand-300">
                {Math.max(...sessions.map((s) => s.wpm))}
              </span>
            </div>
            <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">
                Average WPM
              </span>
              <span className="text-4xl font-bold text-brand-300">
                {Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length)}
              </span>
            </div>
            <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center">
              <span className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">
                Avg Accuracy
              </span>
              <span className="text-4xl font-bold text-green-400">
                {Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length)}%
              </span>
            </div>
          </div>

          {/* Progress Chart */}
          <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
              <TrendingUp className="text-brand-400 w-5 h-5" /> Progress Over Time
            </h2>
            <div className="h-64 w-full text-slate-300">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis
                    dataKey="name"
                    stroke="#475569"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#38bdf8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#4ade80"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f1115',
                      borderColor: '#1e293b',
                      borderRadius: '8px',
                    }}
                    itemStyle={{ fontFamily: 'monospace' }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="wpm"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0f1115', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#4ade80"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0f1115', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Accumulated Keyboard Heatmap */}
          <div className="bg-surface-900/50 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-xl font-semibold text-slate-200 mb-6 flex items-center gap-2">
              <Keyboard className="text-brand-400 w-5 h-5" /> Problem Keys
            </h2>
            <KeyboardHeatmap customMistypedKeys={accumulatedMistypedKeys} />
          </div>

          {/* History List */}
          <div className="bg-surface-900/50 border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-900 border-b border-slate-800 text-slate-400 text-sm uppercase tracking-wider">
                  <th className="p-4 font-medium">Date</th>
                  <th className="p-4 font-medium">WPM</th>
                  <th className="p-4 font-medium">Accuracy</th>
                  <th className="p-4 font-medium">Errors</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {sessions.map((s) => (
                  <tr key={s.id} className="hover:bg-surface-900/80 transition-colors">
                    <td className="p-4 text-slate-300">{new Date(s.timestamp).toLocaleString()}</td>
                    <td className="p-4 font-mono font-bold text-brand-300">{s.wpm}</td>
                    <td className="p-4 font-mono text-green-400">{s.accuracy}%</td>
                    <td className="p-4 font-mono text-orange-400">{s.errorCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
