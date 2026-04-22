import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { Flag } from 'lucide-react';
import type { EndNodeData, WorkflowNode } from '../../types/workflow';
import { useUIStore } from '../../store/uiStore';

type EndNodeType = WorkflowNode & { data: EndNodeData };

export function EndNode({ id, selected, data }: NodeProps<EndNodeType>) {
  const validationErrors = useUIStore(state => state.validationErrors);
  const error = validationErrors.find(e => e.nodeId === id);
  const nodeData = data as EndNodeData;

  return (
    <BaseNode
      id={id}
      selected={selected}
      hasError={!!error}
      errorMessage={error?.message}
      typeLabel="END"
      icon={Flag}
      accentColor="slate"
      handles="target"
    >
      <div className="font-semibold text-slate-800">End</div>
      {nodeData.endMessage && <div className="text-xs text-slate-500 mt-1">{nodeData.endMessage}</div>}
    </BaseNode>
  );
}
