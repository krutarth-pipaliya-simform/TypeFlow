import { create } from 'zustand';
import { openDB } from 'idb';
import type { AnalyticsResult } from './useResultsStore';

const DB_NAME = 'typeflow_db';
const STORE_NAME = 'sessions';

interface SessionRecord extends AnalyticsResult {
  id: string;
  timestamp: number;
}

interface HistoryState {
  sessions: SessionRecord[];
  loadHistory: () => Promise<void>;
  saveSession: (result: AnalyticsResult) => Promise<void>;
  clearHistory: () => Promise<void>;
}

async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export const useHistoryStore = create<HistoryState>((set) => ({
  sessions: [],
  loadHistory: async () => {
    try {
      const db = await initDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const allSessions = await store.getAll();

      set({
        sessions: allSessions.sort((a, b) => b.timestamp - a.timestamp),
      });
    } catch (e) {
      console.error('Failed to load history', e);
    }
  },
  saveSession: async (result) => {
    try {
      const db = await initDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      const newRecord: SessionRecord = {
        ...result,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
      };

      await store.add(newRecord);
      await tx.done;

      set((state) => ({
        sessions: [newRecord, ...state.sessions],
      }));
    } catch (e) {
      console.error('Failed to save session', e);
    }
  },
  clearHistory: async () => {
    try {
      const db = await initDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      await tx.objectStore(STORE_NAME).clear();
      await tx.done;
      set({ sessions: [] });
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  },
}));
