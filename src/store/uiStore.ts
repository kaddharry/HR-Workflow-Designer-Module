import { create } from 'zustand';
import type { ValidationError } from '../types/workflow';

type BackgroundMode = 'dots' | 'grid' | 'none';

interface UIState {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  isPanelOpen: boolean;
  validationErrors: ValidationError[];
  backgroundMode: BackgroundMode;
  connectingNodeId: string | null;
  selectNode: (id: string | null) => void;
  selectEdge: (id: string | null) => void;
  setValidationErrors: (errors: ValidationError[]) => void;
  togglePanel: (open?: boolean) => void;
  openNodeEditor: () => void;
  setBackgroundMode: (mode: BackgroundMode) => void;
  setConnectingNodeId: (id: string | null) => void;
}

const getInitialBg = (): BackgroundMode => {
  try {
    const saved = localStorage.getItem('wf-bg-mode');
    if (saved === 'dots' || saved === 'grid' || saved === 'none') return saved;
  } catch { /* ignore */ }
  return 'dots';
};

export const useUIStore = create<UIState>((set) => ({
  selectedNodeId: null,
  selectedEdgeId: null,
  isPanelOpen: false,
  validationErrors: [],
  backgroundMode: getInitialBg(),
  connectingNodeId: null,
  selectNode: (id) => set({ selectedNodeId: id, selectedEdgeId: null }),
  selectEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null, isPanelOpen: false }),
  setValidationErrors: (errors) => set({ validationErrors: errors }),
  togglePanel: (open) => set((state) => ({ isPanelOpen: open !== undefined ? open : !state.isPanelOpen })),
  openNodeEditor: () => set({ isPanelOpen: true }),
  setBackgroundMode: (mode) => {
    localStorage.setItem('wf-bg-mode', mode);
    set({ backgroundMode: mode });
  },
  setConnectingNodeId: (id) => set({ connectingNodeId: id }),
}));
