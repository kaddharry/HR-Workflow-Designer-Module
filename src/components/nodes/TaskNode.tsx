import type { NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { ClipboardList } from 'lucide-react';
import type { TaskNodeData, WorkflowNode } from '../../types/workflow';
import { useUIStore } from '../../store/uiStore';

type TaskNodeType = WorkflowNode & { data: TaskNodeData };

export function TaskNode({ id, selected, data }: NodeProps<TaskNodeType>) {
  const validationErrors = useUIStore(state => state.validationErrors);
  const error = validationErrors.find(e => e.nodeId === id);
  const nodeData = data as TaskNodeData;

  return (
    <BaseNode
      id={id}
      selected={selected}
      hasError={!!error}
      errorMessage={error?.message}
      typeLabel="TASK"
      icon={ClipboardList}
      accentColor="blue"
    >
      <div className="font-semibold text-slate-800">{nodeData.title || 'Untitled Task'}</div>
      {nodeData.assignee && <div className="text-xs text-slate-500 mt-1">Assignee: {nodeData.assignee}</div>}
      {nodeData.dueDate && <div className="text-xs text-slate-500">Due: {nodeData.dueDate}</div>}
    </BaseNode>
  );
}
