import { create } from 'zustand';
import type { KeystrokeLog } from './useTestStore';
import { calculateMetrics } from '../utils/metrics';

// In a real app, this might just be derived state from a history store,
// but for now we'll compute and store the current session results.

export interface AnalyticsResult {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  errorCount: number;
  mistypedKeys: Record<string, number>;
}

interface ResultsState {
  currentResult: AnalyticsResult | null;
  computeResults: (
    keystrokes: KeystrokeLog[],
    userInput: string,
    text: string,
    duration: number
  ) => void;
}

export const useResultsStore = create<ResultsState>((set) => ({
  currentResult: null,
  computeResults: (keystrokes, userInput, text, duration) => {
    const timeInMins = duration / 60;
    const metrics = calculateMetrics(keystrokes, userInput, text, timeInMins);

    // Mistyped keys
    const validKeystrokes = keystrokes.filter((k) => k.key !== 'Backspace');
    const mistypedKeys: Record<string, number> = {};
    validKeystrokes.forEach((k) => {
      if (!k.isCorrect && k.expected) {
        mistypedKeys[k.expected] = (mistypedKeys[k.expected] || 0) + 1;
      }
    });

    set({
      currentResult: {
        ...metrics,
        mistypedKeys,
      },
    });
  },
}));
