import { anthropic, CLAUDE_MODEL_USER, MAX_TOKENS } from '../api/claudeClient';
import type { WorkflowGraph, SimulationResult, SimulationStep } from '../types/workflow';

function buildMockSimulation(graph: WorkflowGraph, startNodeId?: string): SimulationResult {
  const startTime = Date.now();
  const steps: SimulationStep[] = [];

  // ── Build adjacency list ──────────────────────────────
  const adj = new Map<string, string[]>();
  graph.nodes.forEach(n => adj.set(n.id, []));
  graph.edges.forEach(e => {
    const list = adj.get(e.source);
    if (list) list.push(e.target);
  });

  // ── Find Start node ───────────────────────────────────
  const startNode = startNodeId 
    ? graph.nodes.find(n => n.id === startNodeId)
    : graph.nodes.find(n => {
        const d = n.data as Record<string, unknown>;
        return d.type === 'start' || n.type === 'start';
      });

  if (!startNode) {
    return {
      status: 'error',
      steps: [],
      errorMessage: 'No Start node found',
      executionTimeMs: Date.now() - startTime,
    };
  }

  // ── BFS traversal with cycle detection ────────────────
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];
  visited.add(startNode.id);
  let stepIndex = 0;
  let hasCycle = false;
  const baseTime = new Date();

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    const node = graph.nodes.find(n => n.id === nodeId);
    if (!node) continue;

    const data = node.data as Record<string, unknown>;
    const nodeType = (data.type as string) || node.type || 'task';
    const title = (data.title as string) || (data.endMessage as string) || 'Untitled';

    // Build a contextual message for each node type
    const messages: Record<string, string> = {
      start: 'Workflow initiated successfully',
      task: `Task assigned to ${(data.assignee as string) || 'unassigned'}`,
      approval: `Pending approval from ${(data.approverRole as string) || 'reviewer'}. Auto-approve threshold: ${data.autoApproveThreshold || 0}d`,
      automated: `Executing action: ${(data.actionId as string) || 'unknown'}`,
      end: (data.endMessage as string) || 'Workflow completed',
    };

    steps.push({
      stepIndex,
      nodeId,
      nodeType: nodeType as SimulationStep['nodeType'],
      label: title,
      status: 'success',
      message: messages[nodeType] || 'Step executed',
      timestamp: new Date(baseTime.getTime() + stepIndex * 1500).toISOString(),
    });
    stepIndex++;

    // Process neighbors — detect cycles
    const neighbors = adj.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (visited.has(neighbor)) {
        // ── Cycle detected ────────────────────────────
        hasCycle = true;
        const cycleNode = graph.nodes.find(n => n.id === neighbor);
        const cycleData = cycleNode?.data as Record<string, unknown> | undefined;
        const cycleLabel = (cycleData?.title as string) || neighbor;

        steps.push({
          stepIndex,
          nodeId: neighbor,
          nodeType: ((cycleData?.type as string) || cycleNode?.type || 'task') as SimulationStep['nodeType'],
          label: cycleLabel,
          status: 'error',
          message: `Cycle detected: edge from "${title}" back to "${cycleLabel}"`,
          timestamp: new Date(baseTime.getTime() + stepIndex * 1500).toISOString(),
        });
        stepIndex++;
      } else {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }

  // ── Check for unreachable nodes ───────────────────────
  const unreachable = graph.nodes.filter(n => !visited.has(n.id));
  unreachable.forEach(n => {
    const data = n.data as Record<string, unknown>;
    steps.push({
      stepIndex,
      nodeId: n.id,
      nodeType: ((data.type as string) || n.type || 'task') as SimulationStep['nodeType'],
      label: (data.title as string) || 'Untitled',
      status: 'skipped',
      message: 'Node is unreachable from Start',
      timestamp: new Date(baseTime.getTime() + stepIndex * 1500).toISOString(),
    });
    stepIndex++;
  });

  const successCount = steps.filter(s => s.status === 'success').length;
  const overallStatus = hasCycle ? 'error' as const : 'success' as const;

  return {
    status: overallStatus,
    steps,
    errorMessage: hasCycle ? 'Cycle detected in workflow graph' : undefined,
    executionTimeMs: Date.now() - startTime,
    insights: hasCycle
      ? `Cycle detected in workflow "${graph.name}". Cycles cause infinite loops and must be removed before deployment.`
      : `Workflow "${graph.name}" executed ${successCount} steps successfully. ${
          unreachable.length > 0
            ? `${unreachable.length} node(s) were unreachable and skipped.`
            : 'All nodes were reachable from Start.'
        } Consider adding error handling branches for production use.`,
  };
}

export async function runClaudeSimulation(graph: WorkflowGraph, startNodeId?: string): Promise<SimulationResult> {
  const startTime = Date.now();
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;

  // If no real API key, use mock simulation
  if (!apiKey || apiKey === 'sk-ant-dummy-key-for-development' || apiKey === 'your_anthropic_api_key_here' || apiKey === 'dummy-key-for-github') {
    await new Promise(resolve => setTimeout(resolve, 1200));
    return buildMockSimulation(graph, startNodeId);
  }

  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL_USER,
      max_tokens: MAX_TOKENS,
      system: `You are an HR workflow execution engine. Simulate workflow execution step
by step. Respond ONLY with valid JSON matching the SimulationResult schema. No prose,
no markdown fences. If the workflow has issues (cycles, orphan nodes, missing
connections), reflect them in step statuses.

SimulationResult schema:
{
  "status": "success" | "error",
  "steps": [{ "stepIndex": number, "nodeId": string, "nodeType": string, "label": string, "status": "success" | "error" | "warning" | "skipped", "message": string, "timestamp": ISO string }],
  "errorMessage": string | null,
  "executionTimeMs": number,
  "insights": string
}`,
      messages: [{
        role: 'user',
        content: `Simulate this workflow: ${JSON.stringify(graph, null, 2)}`
      }]
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}';
    const result = JSON.parse(text) as SimulationResult;
    return { ...result, executionTimeMs: Date.now() - startTime };
  } catch {
    return buildMockSimulation(graph, startNodeId);
  }
}
