import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  addEdge,
  ReactFlowProvider,
  BackgroundVariant,
  applyNodeChanges,
  applyEdgeChanges,
  SelectionMode,
} from '@xyflow/react';
import type { Connection, NodeChange, EdgeChange, NodeMouseHandler, Edge, OnConnectStart } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from '../../store/workflowStore';
import { useUIStore } from '../../store/uiStore';
import { StartNode } from '../nodes/StartNode';
import { TaskNode } from '../nodes/TaskNode';
import { ApprovalNode } from '../nodes/ApprovalNode';
import { AutomatedNode } from '../nodes/AutomatedNode';
import { EndNode } from '../nodes/EndNode';
import { StyledEdge } from './edges/StyledEdge';
import { CanvasToolbar } from './CanvasToolbar';
import { EdgeToolbar } from './EdgeToolbar';
import type { WorkflowNode, WorkflowEdge } from '../../types/workflow';

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

const edgeTypes = {
  styled: StyledEdge,
};

const DEFAULT_EDGE_DATA = { color: '#94A3B8', strokeWidth: 2, strokeStyle: 'solid' as const, animated: false };

function Flow() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const storeNodes = useWorkflowStore(state => state.nodes);
  const storeEdges = useWorkflowStore(state => state.edges);
  const setStoreNodes = useWorkflowStore(state => state.setNodes);
  const setStoreEdges = useWorkflowStore(state => state.setEdges);
  const addNodeToStore = useWorkflowStore(state => state.addNode);
  const selectNode = useUIStore(state => state.selectNode);
  const selectEdge = useUIStore(state => state.selectEdge);
  const selectedEdgeId = useUIStore(state => state.selectedEdgeId);
  const backgroundMode = useUIStore(state => state.backgroundMode);
  const setConnectingNodeId = useUIStore(state => state.setConnectingNodeId);

  const openNodeEditor = useUIStore(state => state.openNodeEditor);

  // Edge toolbar midpoint state
  const [edgeMidpoint, setEdgeMidpoint] = useState<{ x: number; y: number } | null>(null);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setStoreNodes((nds) => applyNodeChanges(changes, nds) as WorkflowNode[]);
  }, [setStoreNodes]);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setStoreEdges((eds) => applyEdgeChanges(changes, eds) as WorkflowEdge[]);
  }, [setStoreEdges]);

  const onConnect = useCallback((connection: Connection) => {
    setStoreEdges((eds) => addEdge({
      ...connection,
      type: 'styled',
      data: DEFAULT_EDGE_DATA,
    }, eds) as WorkflowEdge[]);
  }, [setStoreEdges]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) return;

      const position = {
        x: event.clientX - (reactFlowWrapper.current?.getBoundingClientRect().left || 0),
        y: event.clientY - (reactFlowWrapper.current?.getBoundingClientRect().top || 0),
      };

      const defaultData: Record<string, unknown> = {
        start: { type: 'start', title: 'New Start', metadata: [] },
        task: { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
        approval: { type: 'approval', title: 'New Approval', approverRole: 'Manager', autoApproveThreshold: 0 },
        automated: { type: 'automated', title: 'New Automation', actionId: '', actionParams: {} },
        end: { type: 'end', endMessage: '', showSummary: false },
      };

      const newNode: WorkflowNode = {
        id: crypto.randomUUID(),
        type,
        position,
        data: defaultData[type] as WorkflowNode['data'],
      };

      addNodeToStore(newNode);
    },
    [addNodeToStore]
  );

  // Single click to select node
  const onNodeClick: NodeMouseHandler = useCallback((_, node) => {
    selectNode(node.id);
    setEdgeMidpoint(null);
  }, [selectNode]);

  // Double-click opens node form panel for editing
  const onNodeDoubleClick: NodeMouseHandler = useCallback((_, node) => {
    selectNode(node.id);
    setEdgeMidpoint(null);
    openNodeEditor();
  }, [selectNode, openNodeEditor]);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    selectEdge(edge.id);
    selectNode(null);

    // Calculate midpoint for edge toolbar positioning
    const sourceNode = storeNodes.find((n) => n.id === edge.source);
    const targetNode = storeNodes.find((n) => n.id === edge.target);
    if (sourceNode && targetNode) {
      setEdgeMidpoint({
        x: (sourceNode.position.x + targetNode.position.x) / 2 + 140,
        y: (sourceNode.position.y + targetNode.position.y) / 2 + 40,
      });
    }
  }, [selectEdge, selectNode, storeNodes]);

  const onPaneClick = useCallback(() => {
    selectNode(null);
    selectEdge(null);
    setEdgeMidpoint(null);
  }, [selectNode, selectEdge]);

  // Connection UX
  const onConnectStart: OnConnectStart = useCallback((_event, params) => {
    if (params.nodeId) setConnectingNodeId(params.nodeId);
  }, [setConnectingNodeId]);

  const onConnectEnd = useCallback(() => {
    setConnectingNodeId(null);
  }, [setConnectingNodeId]);

  // Background rendering
  const backgroundEl = useMemo(() => {
    if (backgroundMode === 'dots') {
      return <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#CBD5E1" />;
    }
    if (backgroundMode === 'grid') {
      return <Background variant={BackgroundVariant.Lines} gap={24} color="#E2E8F0" />;
    }
    return null;
  }, [backgroundMode]);

  return (
    <div className="flex-1 relative" ref={reactFlowWrapper}>
      <CanvasToolbar />
      {/* Edge toolbar — floated over selected edge */}
      {selectedEdgeId && (
        <EdgeToolbar edgeMidpoint={edgeMidpoint} />
      )}
      <ReactFlow
        nodes={storeNodes}
        edges={storeEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        onConnectStart={onConnectStart}
        onConnectEnd={onConnectEnd}
        onNodesDelete={() => useWorkflowStore.getState()._saveToHistory()}
        onEdgesDelete={() => useWorkflowStore.getState()._saveToHistory()}
        deleteKeyCode="Delete"
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={{
          type: 'styled',
          data: DEFAULT_EDGE_DATA,
        }}
        connectionLineStyle={{
          stroke: '#6366F1',
          strokeWidth: 2,
          strokeDasharray: '6 3',
        }}
        /* Multi-select: hold Ctrl and drag a selection box */
        selectionKeyCode="Control"
        selectionMode={SelectionMode.Partial}
        panOnDrag={true}
        fitView
      >
        {backgroundEl}
        <Controls />
        <MiniMap zoomable pannable />
      </ReactFlow>
    </div>
  );
}

export function WorkflowCanvas() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
