import { create } from 'zustand';
import { generateText } from '../utils/textGenerator';

export interface KeystrokeLog {
  key: string;
  expected: string;
  timestamp: number;
  isCorrect: boolean;
  charIndex: number;
}

interface TestState {
  duration: number;
  setDuration: (seconds: number) => void;
  status: 'idle' | 'running' | 'completed';
  setStatus: (status: 'idle' | 'running' | 'completed') => void;

  text: string;
  userInput: string;
  keystrokes: KeystrokeLog[];

  startTest: () => void;
  endTest: () => void;
  resetTest: () => void;

  handleInput: (
    input: string,
    key: string,
    expected: string,
    isCorrect: boolean,
    charIndex: number
  ) => void;
  appendMoreText: () => void;
}

export const useTestStore = create<TestState>((set) => ({
  duration: 30, // Default 30s
  setDuration: (seconds) => set({ duration: seconds }),
  status: 'idle',
  setStatus: (status) => set({ status }),

  text: generateText(100),
  userInput: '',
  keystrokes: [],

  startTest: () =>
    set({ status: 'running', userInput: '', keystrokes: [], text: generateText(100) }),
  endTest: () => set({ status: 'completed' }),
  resetTest: () => set({ status: 'idle', userInput: '', keystrokes: [], text: generateText(100) }),

  handleInput: (input, key, expected, isCorrect, charIndex) =>
    set((state) => {
      // Only accept input if running or idle (and transition to running)
      if (state.status === 'completed') return {};

      return {
        userInput: input,
        status: 'running',
        keystrokes: [
          ...state.keystrokes,
          { key, expected, timestamp: performance.now(), isCorrect, charIndex },
        ],
      };
    }),

  appendMoreText: () =>
    set((state) => ({
      text: state.text + ' ' + generateText(50),
    })),
}));
