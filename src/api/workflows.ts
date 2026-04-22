import { fetchWrapper } from './client';
import type { WorkflowGraph } from '../types/workflow';

export function getWorkflows(): Promise<WorkflowGraph[]> {
  return fetchWrapper<WorkflowGraph[]>('/api/workflows');
}

export function saveWorkflow(graph: WorkflowGraph): Promise<{ success: boolean }> {
  return fetchWrapper<{ success: boolean }>('/api/workflows', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(graph)
  });
}

export function deleteWorkflow(id: string): Promise<{ success: boolean }> {
  return fetchWrapper<{ success: boolean }>(`/api/workflows/${id}`, {
    method: 'DELETE'
  });
}
