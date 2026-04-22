import { useCallback } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import type { ValidationError } from '../types/workflow';

export function useWorkflowValidation() {
  const nodes = useWorkflowStore(state => state.nodes);
  const edges = useWorkflowStore(state => state.edges);

  const validate = useCallback((): ValidationError[] => {
    const errors: ValidationError[] = [];

    // Check for Start node
    const startNodes = nodes.filter(n => n.type === 'start');
    if (startNodes.length === 0) {
      errors.push({ nodeId: '', message: 'Workflow must have exactly one Start node', severity: 'error' });
    } else if (startNodes.length > 1) {
      startNodes.slice(1).forEach(n => {
        errors.push({ nodeId: n.id, message: 'Only one Start node is allowed', severity: 'error' });
      });
    }

    // Check for End node
    const endNodes = nodes.filter(n => n.type === 'end');
    if (endNodes.length === 0) {
      errors.push({ nodeId: '', message: 'Workflow must have at least one End node', severity: 'error' });
    }

    // Check for orphan nodes (no incoming or outgoing edges)
    nodes.forEach(n => {
      const hasIncoming = edges.some(e => e.target === n.id);
      const hasOutgoing = edges.some(e => e.source === n.id);
      
      if (!hasIncoming && !hasOutgoing) {
        const title = (n.data as Record<string, unknown>).title as string || n.id;
        errors.push({ nodeId: n.id, message: `Node '${title}' is not connected to anything`, severity: 'warning' });
      }
    });

    // Check for required fields
    nodes.forEach(n => {
      const data = n.data as Record<string, unknown>;
      if (n.type !== 'end' && (!data.title || (data.title as string).trim() === '')) {
        errors.push({ nodeId: n.id, message: `'Title' is required on node`, severity: 'error' });
      }
      if (n.type === 'automated' && (!data.actionId || (data.actionId as string).trim() === '')) {
        const title = data.title as string || 'Untitled';
        errors.push({ nodeId: n.id, message: `Select an action for node '${title}'`, severity: 'error' });
      }
    });

    // Cycle detection using DFS
    const adjacencyList = new Map<string, string[]>();
    nodes.forEach(n => adjacencyList.set(n.id, []));
    edges.forEach(e => {
      const list = adjacencyList.get(e.source);
      if (list) list.push(e.target);
    });

    const visited = new Set<string>();
    const recStack = new Set<string>();

    function dfs(nodeId: string): boolean {
      visited.add(nodeId);
      recStack.add(nodeId);

      const neighbors = adjacencyList.get(nodeId) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          if (dfs(neighbor)) return true;
        } else if (recStack.has(neighbor)) {
          const node = nodes.find(n => n.id === neighbor);
          const title = node ? (node.data as Record<string, unknown>).title as string : neighbor;
          errors.push({ nodeId: neighbor, message: `Cycle detected involving node '${title}'`, severity: 'error' });
          return true;
        }
      }

      recStack.delete(nodeId);
      return false;
    }

    nodes.forEach(n => {
      if (!visited.has(n.id)) dfs(n.id);
    });

    // Check for disconnected subgraph (unreachable from Start)
    if (startNodes.length === 1) {
      const reachable = new Set<string>();
      const queue = [startNodes[0].id];
      reachable.add(startNodes[0].id);

      while (queue.length > 0) {
        const current = queue.shift()!;
        const neighbors = adjacencyList.get(current) || [];
        for (const neighbor of neighbors) {
          if (!reachable.has(neighbor)) {
            reachable.add(neighbor);
            queue.push(neighbor);
          }
        }
      }

      if (reachable.size < nodes.length) {
        const unreachable = nodes.filter(n => !reachable.has(n.id));
        unreachable.forEach(n => {
          errors.push({ nodeId: n.id, message: 'Some nodes are unreachable from Start', severity: 'warning' });
        });
      }
    }

    return errors;
  }, [nodes, edges]);

  return { validate };
}
