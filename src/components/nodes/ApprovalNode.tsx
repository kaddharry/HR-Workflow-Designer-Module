import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { UserCheck } from 'lucide-react';
import type { ApprovalNodeData, WorkflowNode } from '../../types/workflow';
import { useUIStore } from '../../store/uiStore';

type ApprovalNodeType = WorkflowNode & { data: ApprovalNodeData };

export function ApprovalNode({ id, selected, data }: NodeProps<ApprovalNodeType>) {
  const validationErrors = useUIStore(state => state.validationErrors);
  const error = validationErrors.find(e => e.nodeId === id);
  const nodeData = data as ApprovalNodeData;

  return (
    <BaseNode
      id={id}
      selected={selected}
      hasError={!!error}
      errorMessage={error?.message}
      typeLabel="APPROVAL"
      icon={UserCheck}
      accentColor="amber"
    >
      <div className="font-semibold text-slate-800">{nodeData.title || 'Approval'}</div>
      <div className="text-xs text-slate-500 mt-1">Approver: {nodeData.approverRole || 'Unassigned'}</div>
      <div className="text-xs text-slate-500">Auto-approve: {nodeData.autoApproveThreshold}d</div>
    </BaseNode>
  );
}
