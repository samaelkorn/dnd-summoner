import { create } from 'zustand';
import {
  INITIAL_SKILL_RESULT,
  ROLL_LOG_LIMIT,
  TABS,
  UI_STORAGE_KEY
} from '../domain/constants';
import type { ModalKind, RollEntry, TabKey, ToastTone } from '../domain/types';

interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
  visible: boolean;
}

interface UiStore {
  activeTab: TabKey;
  rollLog: RollEntry[];
  skillResult: string;
  modalKind: ModalKind | null;
  toast: ToastState;
  setTab: (tab: TabKey) => void;
  addRoll: (text: string, tone: '' | 'miss' | 'crit') => void;
  clearRollLog: () => void;
  setSkillResult: (text: string) => void;
  openModal: (kind: ModalKind) => void;
  closeModal: () => void;
  showToast: (message: string, tone?: ToastTone, duration?: number) => void;
  hideToast: (id: number) => void;
}

function readStoredTab(): TabKey {
  if (typeof window === 'undefined') return 'overview';
  try {
    const raw = window.localStorage.getItem(UI_STORAGE_KEY);
    if (!raw) return 'overview';
    const parsed = JSON.parse(raw) as { activeTab?: string };
    return TABS.some((tab) => tab.id === parsed.activeTab) ? (parsed.activeTab as TabKey) : 'overview';
  } catch {
    return 'overview';
  }
}

function storeTab(tab: TabKey): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UI_STORAGE_KEY, JSON.stringify({ activeTab: tab }));
  } catch {
    // UI preference is best-effort; the character store has its own persistence.
  }
}

let nextRollId = 0;
let nextToastId = 0;
let toastTimer: number | undefined;

export const useUiStore = create<UiStore>((set, get) => ({
  activeTab: readStoredTab(),
  rollLog: [],
  skillResult: INITIAL_SKILL_RESULT,
  modalKind: null,
  toast: { id: 0, message: '', tone: '', visible: false },

  setTab: (tab) => {
    if (!TABS.some((entry) => entry.id === tab)) return;
    set({ activeTab: tab });
    storeTab(tab);
  },

  addRoll: (text, tone = '') => {
    const entry = { id: (nextRollId += 1), text, tone };
    set({ rollLog: [entry, ...get().rollLog].slice(0, ROLL_LOG_LIMIT) });
  },

  clearRollLog: () => set({ rollLog: [] }),

  setSkillResult: (text) => set({ skillResult: text }),

  openModal: (kind) => set({ modalKind: kind }),

  closeModal: () => set({ modalKind: null }),

  showToast: (message, tone = '', duration = 3000) => {
    if (typeof window === 'undefined') return;
    if (toastTimer) window.clearTimeout(toastTimer);
    const id = (nextToastId += 1);
    set({ toast: { id, message, tone, visible: true } });
    toastTimer = window.setTimeout(() => {
      const current = get().toast;
      if (current.id === id) set({ toast: { ...current, visible: false } });
    }, duration);
  },

  hideToast: (id) => {
    const current = get().toast;
    if (current.id === id) set({ toast: { ...current, visible: false } });
  }
}));
