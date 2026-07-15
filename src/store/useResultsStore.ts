import { create } from 'zustand';
import type { KeystrokeLog } from './useTestStore';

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
    const validKeystrokes = keystrokes.filter((k) => k.key !== 'Backspace');
    const total = validKeystrokes.length;
    const correct = validKeystrokes.filter((k) => k.isCorrect).length;
    const errors = total - correct;

    // WPM based on strictly correct words (Monkeytype style)
    let correctWordChars = 0;
    const expectedWords = text.split(' ');
    const typedWords = userInput.split(' ');

    for (let i = 0; i < typedWords.length; i++) {
      if (typedWords[i] === expectedWords[i]) {
        correctWordChars += expectedWords[i].length;
        if (i < typedWords.length - 1) {
          correctWordChars += 1; // Count the space after the word
        }
      }
    }

    // Calculate final metrics
    const timeInMins = duration / 60;
    const wpm = Math.round(correctWordChars / 5 / timeInMins);
    const rawWpm = Math.round(userInput.length / 5 / timeInMins);
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Mistyped keys
    const mistypedKeys: Record<string, number> = {};
    validKeystrokes.forEach((k) => {
      if (!k.isCorrect && k.expected) {
        mistypedKeys[k.expected] = (mistypedKeys[k.expected] || 0) + 1;
      }
    });

    set({
      currentResult: {
        wpm,
        rawWpm,
        accuracy,
        totalKeystrokes: total,
        correctKeystrokes: correct,
        errorCount: errors,
        mistypedKeys,
      },
    });
  },
}));
