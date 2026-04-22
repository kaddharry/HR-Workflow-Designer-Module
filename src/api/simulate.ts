import { fetchWrapper } from './client';
import type { WorkflowGraph, SimulationResult } from '../types/workflow';

export function postSimulate(graph: WorkflowGraph, startNodeId?: string): Promise<SimulationResult> {
  return fetchWrapper<SimulationResult>('/api/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ graph, startNodeId })
  });
}
