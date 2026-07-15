import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CaretStyle = 'line' | 'block' | 'underline';
export type FontFamily = 'mono' | 'sans' | 'serif';

interface SettingsState {
  caretStyle: CaretStyle;
  fontFamily: FontFamily;
  smoothCaret: boolean;
  updateSetting: <K extends keyof Omit<SettingsState, 'updateSetting'>>(
    key: K,
    value: SettingsState[K]
  ) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      caretStyle: 'line',
      fontFamily: 'mono',
      smoothCaret: true,
      updateSetting: (key, value) => set({ [key]: value }),
    }),
    {
      name: 'typeflow-settings',
    }
  )
);
