import { anthropic, CLAUDE_MODEL_USER } from '../api/claudeClient';
import type { NodeAssistRequest, WorkflowNodeData } from '../types/workflow';

function buildMockAssist(req: NodeAssistRequest): Partial<WorkflowNodeData> {
  const suggestions: Record<string, Partial<WorkflowNodeData>> = {
    start: { type: 'start', title: `${req.workflowName} - Start`, metadata: [] } as Partial<WorkflowNodeData>,
    task: { type: 'task', title: 'Review Application', description: 'Review submitted application for completeness', assignee: 'HR Coordinator', dueDate: '2d', customFields: [] } as Partial<WorkflowNodeData>,
    approval: { type: 'approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 3 } as Partial<WorkflowNodeData>,
    automated: { type: 'automated', title: 'Send Notification', actionId: 'send_email', actionParams: { recipient: 'team@company.com', subject: 'Action Required', body: 'Please review the pending item.' } } as Partial<WorkflowNodeData>,
    end: { type: 'end', endMessage: 'Process completed successfully', showSummary: true } as Partial<WorkflowNodeData>,
  };

  return suggestions[req.nodeType] || {};
}

export async function runNodeAssist(req: NodeAssistRequest): Promise<Partial<WorkflowNodeData>> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  
  // If no real API key, use mock suggestions
  if (!apiKey || apiKey === 'sk-ant-dummy-key-for-development' || apiKey === 'your_anthropic_api_key_here') {
    await new Promise(resolve => setTimeout(resolve, 800));
    return buildMockAssist(req);
  }

  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL_USER,
      max_tokens: 500,
      system: `You are an HR workflow configuration assistant. Given a node type and
workflow context, suggest sensible configuration values. Respond ONLY with valid JSON
matching the node's data schema. No prose, no markdown fences.`,
      messages: [{
        role: 'user',
        content: `Workflow: "${req.workflowName}"
Existing nodes: ${JSON.stringify(req.existingNodes)}
Node type to configure: ${req.nodeType}
Current (partial) config: ${JSON.stringify(req.currentData)}

Suggest complete, sensible values for this ${req.nodeType} node.`
      }]
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}';
    return JSON.parse(text);
  } catch {
    return buildMockAssist(req);
  }
}
