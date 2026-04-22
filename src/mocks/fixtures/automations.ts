import type { Automation } from '../../types/workflow';

export const automationsFixture: Automation[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
  { id: 'update_hrms', label: 'Update HRMS', params: ['employeeId', 'status'] },
];
