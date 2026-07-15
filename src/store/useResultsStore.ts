import { create } from 'zustand';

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
  computeResults: (keystrokes: any[], userInput: string, text: string, duration: number) => void;
}

export const useResultsStore = create<ResultsState>((set) => ({
  currentResult: null,
  computeResults: (keystrokes, userInput, text, duration) => {
    const validKeystrokes = keystrokes.filter(k => k.key !== 'Backspace');
    const total = validKeystrokes.length;
    const correct = validKeystrokes.filter((k) => k.isCorrect).length;
    const errors = total - correct;
    
    // Calculate uncorrected errors for Net WPM
    let uncorrectedErrors = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== text[i]) {
        uncorrectedErrors++;
      }
    }
    
    // Calculate final metrics (Standard Net WPM formula)
    const timeInMins = duration / 60;
    const grossWpm = (userInput.length / 5) / timeInMins;
    const wpm = Math.max(0, Math.round(grossWpm - (uncorrectedErrors / timeInMins)));
    const rawWpm = Math.round(grossWpm);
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
      }
    });
  }
}));
