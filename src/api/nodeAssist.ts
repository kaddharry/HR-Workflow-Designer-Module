import { fetchWrapper } from './client';
import type { NodeType, WorkflowNodeData, WorkflowNode } from '../types/workflow';

export function suggestNodeConfig(
  nodeType: NodeType,
  workflowName: string,
  existingNodes: WorkflowNode[],
  currentData: Partial<WorkflowNodeData>
): Promise<Partial<WorkflowNodeData>> {
  return fetchWrapper<Partial<WorkflowNodeData>>('/api/assist-node', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      nodeType, 
      workflowName, 
      existingNodes: existingNodes.map(n => ({ type: n.type, title: 'title' in n.data ? (n.data.title as string) : n.type })), 
      currentData 
    })
  });
}
