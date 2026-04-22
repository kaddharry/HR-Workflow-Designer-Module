import { http, HttpResponse } from 'msw';
import { automationsFixture } from './fixtures/automations';
import { workflowsFixture } from './fixtures/workflows';
import { runClaudeSimulation } from './simulateHandler';
import { runNodeAssist } from './assistHandler';
import type { WorkflowGraph, NodeAssistRequest } from '../types/workflow';

let workflows = [...workflowsFixture];

export const handlers = [
  http.get('/api/automations', () => {
    return HttpResponse.json(automationsFixture);
  }),

  http.post('/api/simulate', async ({ request }) => {
    const { graph, startNodeId } = await request.json() as { graph: WorkflowGraph, startNodeId?: string };
    const result = await runClaudeSimulation(graph, startNodeId);
    return HttpResponse.json(result);
  }),

  http.post('/api/assist-node', async ({ request }) => {
    const req = await request.json() as NodeAssistRequest;
    const result = await runNodeAssist(req);
    return HttpResponse.json(result);
  }),

  http.get('/api/workflows', () => {
    return HttpResponse.json(workflows);
  }),

  http.post('/api/workflows', async ({ request }) => {
    const graph = await request.json() as WorkflowGraph;
    const index = workflows.findIndex(w => w.id === graph.id);
    if (index >= 0) {
      workflows[index] = graph;
    } else {
      workflows.push(graph);
    }
    return HttpResponse.json({ success: true });
  }),

  http.delete('/api/workflows/:id', ({ params }) => {
    workflows = workflows.filter(w => w.id !== params.id);
    return HttpResponse.json({ success: true });
  })
];
