import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Play } from 'lucide-react';
import type { StartNodeData, WorkflowNode } from '../../types/workflow';
import { useUIStore } from '../../store/uiStore';

type StartNodeType = WorkflowNode & { data: StartNodeData };

export function StartNode({ id, selected, data }: NodeProps<StartNodeType>) {
  const validationErrors = useUIStore(state => state.validationErrors);
  const error = validationErrors.find(e => e.nodeId === id);
  const nodeData = data as StartNodeData;

  return (
    <BaseNode
      id={id}
      selected={selected}
      hasError={!!error}
      errorMessage={error?.message}
      typeLabel="START"
      icon={Play}
      accentColor="emerald"
      handles="source"
    >
      <div className="font-semibold text-slate-800">{nodeData.title || 'Start'}</div>
    </BaseNode>
  );
}
