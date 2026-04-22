import { create } from 'zustand';
import type { WorkflowNode, WorkflowEdge, WorkflowGraph, WorkflowNodeData, NodeType } from '../types/workflow';

const getDefaultNodeData = (type: NodeType): WorkflowNodeData => {
  const defaults: Record<NodeType, WorkflowNodeData> = {
    start: { type: 'start', title: 'New Start', metadata: [] },
    task: { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
    approval: { type: 'approval', title: 'New Approval', approverRole: 'Manager', autoApproveThreshold: 0 },
    automated: { type: 'automated', title: 'New Automation', actionId: '', actionParams: {} },
    end: { type: 'end', endMessage: '', showSummary: false },
  };
  return defaults[type];
};

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  name: string;
  history: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
  future: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
  setNodes: (n: WorkflowNode[] | ((nodes: WorkflowNode[]) => WorkflowNode[])) => void;
  setEdges: (e: WorkflowEdge[] | ((edges: WorkflowEdge[]) => WorkflowEdge[])) => void;
  addNode: (n: WorkflowNode) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (id: string) => void;
  updateEdgeStyle: (edgeId: string, style: Record<string, unknown>) => void;
  addConnectedNode: (sourceId: string, type: NodeType) => void;
  undo: () => void;
  redo: () => void;
  loadWorkflow: (g: WorkflowGraph) => void;
  serializeGraph: () => WorkflowGraph;
  setName: (name: string) => void;
  _saveToHistory: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  name: 'New Workflow',
  history: [],
  future: [],

  _saveToHistory: () => {
    const { nodes, edges, history } = get();
    set({
      history: [...history, { nodes, edges }],
      future: []
    });
  },

  setNodes: (n) => {
    set((state) => {
      const newNodes = typeof n === 'function' ? n(state.nodes) : n;
      return { nodes: newNodes };
    });
  },

  setEdges: (e) => {
    set((state) => {
      const newEdges = typeof e === 'function' ? e(state.edges) : e;
      return { edges: newEdges };
    });
  },

  addNode: (n) => {
    get()._saveToHistory();
    set((state) => ({ nodes: [...state.nodes, n] }));
  },

  updateNodeData: (id, data) => {
    get()._saveToHistory();
    set((state) => ({
      nodes: state.nodes.map((node) => 
        node.id === id ? { ...node, data: { ...node.data, ...data } as WorkflowNodeData } : node
      )
    }));
  },

  deleteNode: (id) => {
    get()._saveToHistory();
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter((edge) => edge.source !== id && edge.target !== id)
    }));
  },

  undo: () => {
    const { history, future, nodes, edges } = get();
    if (history.length === 0) return;
    
    const previous = history[history.length - 1];
    const newHistory = history.slice(0, history.length - 1);
    
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      history: newHistory,
      future: [{ nodes, edges }, ...future]
    });
  },

  redo: () => {
    const { history, future, nodes, edges } = get();
    if (future.length === 0) return;
    
    const next = future[0];
    const newFuture = future.slice(1);
    
    set({
      nodes: next.nodes,
      edges: next.edges,
      history: [...history, { nodes, edges }],
      future: newFuture
    });
  },

  loadWorkflow: (g) => {
    set({
      nodes: g.nodes,
      edges: g.edges,
      name: g.name,
      history: [],
      future: []
    });
  },

  serializeGraph: () => {
    const { nodes, edges, name } = get();
    return {
      id: crypto.randomUUID(),
      name,
      nodes,
      edges,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  },

  updateEdgeStyle: (edgeId, style) => {
    get()._saveToHistory();
    set((state) => ({
      edges: state.edges.map((edge) =>
        edge.id === edgeId
          ? { ...edge, data: { ...(edge.data ?? {}), ...style } }
          : edge
      ),
    }));
  },

  addConnectedNode: (sourceId, type) => {
    const sourceNode = get().nodes.find((n) => n.id === sourceId);
    if (!sourceNode) return;

    get()._saveToHistory();

    const newNodeId = `${type}-${Date.now()}`;
    const newNode: WorkflowNode = {
      id: newNodeId,
      type,
      position: {
        x: sourceNode.position.x,
        y: sourceNode.position.y + 180,
      },
      data: getDefaultNodeData(type),
    };

    const newEdge: WorkflowEdge = {
      id: `e-${sourceId}-${newNodeId}`,
      source: sourceId,
      target: newNodeId,
      type: 'styled',
      data: { color: '#94A3B8', strokeWidth: 2, strokeStyle: 'solid', animated: false },
    };

    set((state) => ({
      nodes: [...state.nodes, newNode],
      edges: [...state.edges, newEdge],
    }));
  },

  setName: (name) => set({ name })
}));
