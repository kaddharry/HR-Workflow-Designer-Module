import { z } from 'zod';
import type { Node, Edge } from '@xyflow/react';

export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface KeyValuePair { key: string; value: string; }

// Use index signature so data satisfies Record<string, unknown>
export interface StartNodeData {
  [key: string]: unknown;
  type: 'start'; title: string; metadata: KeyValuePair[];
}
export interface TaskNodeData {
  [key: string]: unknown;
  type: 'task'; title: string; description: string;
  assignee: string; dueDate: string; customFields: KeyValuePair[];
}
export interface ApprovalNodeData {
  [key: string]: unknown;
  type: 'approval'; title: string;
  approverRole: 'Manager' | 'HRBP' | 'Director';
  autoApproveThreshold: number;
}
export interface AutomatedNodeData {
  [key: string]: unknown;
  type: 'automated'; title: string;
  actionId: string; actionParams: Record<string, string>;
}
export interface EndNodeData {
  [key: string]: unknown;
  type: 'end'; endMessage: string; showSummary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData | TaskNodeData | ApprovalNodeData | AutomatedNodeData | EndNodeData;

export type WorkflowNode = Node<WorkflowNodeData>;
export interface EdgeStyleData {
  [key: string]: unknown;
  color?: string;
  strokeWidth?: number;
  strokeStyle?: 'solid' | 'dashed' | 'dotted';
  animated?: boolean;
}

export type WorkflowEdge = Edge;

export interface WorkflowGraph {
  id: string; name: string;
  nodes: WorkflowNode[]; edges: WorkflowEdge[];
  createdAt: string; updatedAt: string;
}

export interface Automation {
  id: string; label: string; params: string[];
}

export interface SimulationStep {
  stepIndex: number; nodeId: string; nodeType: NodeType;
  label: string; status: 'pending' | 'running' | 'success' | 'error' | 'warning' | 'skipped';
  message?: string; timestamp: string;
}

export interface SimulationResult {
  status: 'success' | 'error';
  steps: SimulationStep[];
  errorMessage?: string;
  executionTimeMs: number;
  insights?: string;
}

export interface NodeAssistRequest {
  nodeType: NodeType;
  workflowName: string;
  existingNodes: Array<{ type: NodeType; title: string }>;
  currentData: Partial<WorkflowNodeData>;
}

export interface ValidationError {
  nodeId: string; message: string; severity: 'error' | 'warning';
}

// Zod schemas for validation
export const KeyValuePairSchema = z.object({
  key: z.string(),
  value: z.string()
});

export const StartNodeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  metadata: z.array(KeyValuePairSchema)
});

export const TaskNodeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  assignee: z.string().min(1, 'Assignee is required'),
  dueDate: z.string().optional(),
  customFields: z.array(KeyValuePairSchema)
});

export const ApprovalNodeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  approverRole: z.enum(['Manager', 'HRBP', 'Director']),
  autoApproveThreshold: z.number().min(0)
});

export const AutomatedNodeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  actionId: z.string().min(1, 'Action is required'),
  actionParams: z.record(z.string(), z.string())
});

export const EndNodeSchema = z.object({
  endMessage: z.string(),
  showSummary: z.boolean()
});

export const WorkflowGraphSchema = z.object({
  id: z.string(),
  name: z.string(),
  nodes: z.array(z.any()),
  edges: z.array(z.any()),
  createdAt: z.string(),
  updatedAt: z.string()
});
