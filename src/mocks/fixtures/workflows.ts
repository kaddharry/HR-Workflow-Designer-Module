import type { WorkflowGraph } from '../../types/workflow';

export const workflowsFixture: WorkflowGraph[] = [
  {
    id: 'workflow-1',
    name: 'Employee Onboarding',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nodes: [
      { id: 'start-1', type: 'start', position: { x: 50, y: 50 }, data: { type: 'start', title: 'Start Onboarding', metadata: [] } },
      { id: 'task-1', type: 'task', position: { x: 250, y: 50 }, data: { type: 'task', title: 'Collect Documents', description: 'Collect ID and tax forms', assignee: 'HR Coordinator', dueDate: '3d', customFields: [] } },
      { id: 'task-2', type: 'task', position: { x: 450, y: 50 }, data: { type: 'task', title: 'IT Setup', description: 'Provision laptop and accounts', assignee: 'IT Admin', dueDate: '1d', customFields: [] } },
      { id: 'auto-1', type: 'automated', position: { x: 650, y: 50 }, data: { type: 'automated', title: 'Welcome Email', actionId: 'send_email', actionParams: { to: 'new_hire@company.com', subject: 'Welcome!' } } },
      { id: 'appr-1', type: 'approval', position: { x: 850, y: 50 }, data: { type: 'approval', title: 'Final Review', approverRole: 'HRBP', autoApproveThreshold: 5 } },
      { id: 'auto-2', type: 'automated', position: { x: 1050, y: 50 }, data: { type: 'automated', title: 'Activate Profile', actionId: 'update_hrms', actionParams: { employeeId: '{new_hire_id}', status: 'active' } } },
      { id: 'end-1', type: 'end', position: { x: 1250, y: 50 }, data: { type: 'end', endMessage: 'Onboarding Complete', showSummary: true } }
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1' },
      { id: 'e2', source: 'task-1', target: 'task-2' },
      { id: 'e3', source: 'task-2', target: 'auto-1' },
      { id: 'e4', source: 'auto-1', target: 'appr-1' },
      { id: 'e5', source: 'appr-1', target: 'auto-2' },
      { id: 'e6', source: 'auto-2', target: 'end-1' }
    ]
  },
  {
    id: 'workflow-2',
    name: 'Leave Approval',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nodes: [
      { id: 'start-2', type: 'start', position: { x: 50, y: 50 }, data: { type: 'start', title: 'Leave Request Initiated', metadata: [] } },
      { id: 'appr-2', type: 'approval', position: { x: 250, y: 50 }, data: { type: 'approval', title: 'Manager Review', approverRole: 'Manager', autoApproveThreshold: 0 } },
      { id: 'auto-3', type: 'automated', position: { x: 450, y: 50 }, data: { type: 'automated', title: 'Notify HR', actionId: 'send_slack', actionParams: { channel: '#hr-leaves', message: 'Leave approved' } } },
      { id: 'task-3', type: 'task', position: { x: 650, y: 50 }, data: { type: 'task', title: 'Update Leave Register', description: 'Log the leave in the system', assignee: 'HR Admin', dueDate: '', customFields: [] } },
      { id: 'end-2', type: 'end', position: { x: 850, y: 50 }, data: { type: 'end', endMessage: 'Leave Processed', showSummary: false } }
    ],
    edges: [
      { id: 'e7', source: 'start-2', target: 'appr-2' },
      { id: 'e8', source: 'appr-2', target: 'auto-3' },
      { id: 'e9', source: 'auto-3', target: 'task-3' },
      { id: 'e10', source: 'task-3', target: 'end-2' }
    ]
  }
];
