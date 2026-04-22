import { create } from 'zustand';
import type { SimulationStep, SimulationResult } from '../types/workflow';

interface SimulationState {
  status: 'idle' | 'running' | 'success' | 'error';
  steps: SimulationStep[];
  errorMessage: string | null;
  executionTimeMs: number | null;
  insights: string | null;
  // Animation state
  activeNodeId: string | null;
  completedNodeIds: string[];
  errorNodeIds: string[];
  isAnimating: boolean;
  setResult: (r: SimulationResult) => void;
  reset: () => void;
  setStatus: (status: 'idle' | 'running' | 'success' | 'error') => void;
  setActiveNode: (id: string | null) => void;
  markCompleted: (id: string) => void;
  markError: (id: string) => void;
  resetAnimation: () => void;
  setIsAnimating: (val: boolean) => void;
}

export const useSimulationStore = create<SimulationState>((set) => ({
  status: 'idle',
  steps: [],
  errorMessage: null,
  executionTimeMs: null,
  insights: null,
  activeNodeId: null,
  completedNodeIds: [],
  errorNodeIds: [],
  isAnimating: false,
  setResult: (r) => set({
    status: r.status,
    steps: r.steps,
    errorMessage: r.errorMessage || null,
    executionTimeMs: r.executionTimeMs,
    insights: r.insights || null
  }),
  reset: () => set({
    status: 'idle',
    steps: [],
    errorMessage: null,
    executionTimeMs: null,
    insights: null
  }),
  setStatus: (status) => set({ status }),
  setActiveNode: (id) => set({ activeNodeId: id }),
  markCompleted: (id) => set((state) => ({
    completedNodeIds: [...state.completedNodeIds, id],
  })),
  markError: (id) => set((state) => ({
    errorNodeIds: [...state.errorNodeIds, id],
  })),
  resetAnimation: () => set({
    activeNodeId: null,
    completedNodeIds: [],
    errorNodeIds: [],
    isAnimating: false,
  }),
  setIsAnimating: (val) => set({ isAnimating: val }),
}));
