import { useEffect, useState } from 'react';
import { useTestStore } from '../store/useTestStore';
import { useResultsStore } from '../store/useResultsStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { TypingArea } from '../components/TypingArea';
import { useNavigate } from 'react-router';
import { calculateMetrics } from '../utils/metrics';

export function TypingTestPage() {
  const { duration, setDuration, status, resetTest, endTest, keystrokes, userInput, text } =
    useTestStore();
  const { computeResults } = useResultsStore();
  const { saveSession } = useHistoryStore();
  const [timeLeft, setTimeLeft] = useState(duration);
  const navigate = useNavigate();

  // Reset test on mount to clear any 'completed' state from a previous run
  useEffect(() => {
    resetTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timer countdown logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (status === 'running') {
      interval = setInterval(() => {
        setTimeLeft((t) => (t > 0 ? t - 1 : 0));
      }, 1000);
    } else if (status === 'idle') {
      setTimeout(() => setTimeLeft(duration), 0);
    }

    return () => clearInterval(interval);
  }, [status, duration]);

  // Test completion logic
  useEffect(() => {
    if (status === 'running' && timeLeft === 0) {
      endTest();

      // Use getState to get the absolute latest values
      const state = useTestStore.getState();
      computeResults(state.keystrokes, state.userInput, state.text, duration);

      // We need a slight delay to let zustand set currentResult before saving it
      setTimeout(() => {
        const result = useResultsStore.getState().currentResult;
        if (result) {
          saveSession(result);
          navigate('/results/latest');
        }
      }, 0);
    }
  }, [timeLeft, status, duration, endTest, computeResults, saveSession, navigate]);

  // Handle duration change
  const handleDurationChange = (t: number) => {
    if (status === 'running') return; // Don't allow changing during test
    setDuration(t);
    resetTest();
    setTimeout(() => {
      document.getElementById('typing-input')?.focus();
    }, 0);
  };

  // Live Metrics Calculation
  const timeElapsed = duration - (timeLeft || 0); // avoid div by 0 for now
  const timeInMins = timeElapsed > 0 ? timeElapsed / 60 : 0;

  const metrics = calculateMetrics(keystrokes, userInput, text, timeInMins);

  const liveWpm = metrics.wpm;
  const liveAccuracy = metrics.accuracy;

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-5xl mx-auto py-12">
      {/* Test Controls / Config */}
      <div
        className="flex items-center gap-4 mb-16 px-6 py-3 rounded-full bg-surface-900/50 backdrop-blur-md border border-slate-800/50 shadow-xl shadow-black/20"
        onMouseDown={(e) => e.preventDefault()}
      >
        <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
          {[15, 30, 60, 120].map((t) => (
            <button
              key={t}
              onClick={() => handleDurationChange(t)}
              disabled={status === 'running'}
              className={`px-3 py-1 rounded-md transition-all duration-200 ${
                duration === t
                  ? 'bg-brand-500/20 text-brand-300 shadow-[0_0_15px_rgba(14,165,233,0.3)]'
                  : 'hover:text-slate-200 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {t}s
            </button>
          ))}
        </div>
      </div>

      {/* Typing Area */}
      <div id="typing-container" className="w-full h-[150px] overflow-hidden relative rounded-xl">
        <TypingArea />
      </div>

      {/* Live Metrics */}
      <div
        className={`mt-16 flex items-center gap-16 text-slate-400 font-mono text-xl transition-opacity duration-300 ${status === 'idle' && keystrokes.length === 0 ? 'opacity-50' : 'opacity-100'}`}
      >
        <div className="flex flex-col items-center">
          <span className="text-sm uppercase tracking-widest text-slate-500 mb-1">Time</span>
          <span className="text-4xl text-brand-300 font-bold drop-shadow-[0_0_10px_rgba(14,165,233,0.3)] w-16 text-center">
            {timeLeft}
          </span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-sm uppercase tracking-widest text-slate-500 mb-1">WPM</span>
          <span className="text-4xl font-bold w-20 text-center">{liveWpm}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-sm uppercase tracking-widest text-slate-500 mb-1">Acc</span>
          <span className="text-4xl font-bold w-20 text-center">{liveAccuracy}%</span>
        </div>
      </div>
    </div>
  );
}
