import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Zap } from 'lucide-react';
import type { AutomatedNodeData, WorkflowNode } from '../../types/workflow';
import { useUIStore } from '../../store/uiStore';

type AutomatedNodeType = WorkflowNode & { data: AutomatedNodeData };

export function AutomatedNode({ id, selected, data }: NodeProps<AutomatedNodeType>) {
  const validationErrors = useUIStore(state => state.validationErrors);
  const error = validationErrors.find(e => e.nodeId === id);
  const nodeData = data as AutomatedNodeData;

  return (
    <BaseNode
      id={id}
      selected={selected}
      hasError={!!error}
      errorMessage={error?.message}
      typeLabel="AUTOMATED"
      icon={Zap}
      accentColor="violet"
    >
      <div className="font-semibold text-slate-800">{nodeData.title || 'Automation'}</div>
      {nodeData.actionId && <div className="text-xs text-slate-500 mt-1">Action: {nodeData.actionId}</div>}
    </BaseNode>
  );
}
