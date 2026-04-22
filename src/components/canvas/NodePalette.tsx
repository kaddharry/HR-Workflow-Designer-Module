import type { NodeType, WorkflowGraph } from '../../types/workflow';
import { cn } from '../../lib/utils';
import { Play, CheckSquare, ListTodo, Settings, Flag, FileText } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const NODE_TYPES: { type: NodeType; label: string; icon: React.ReactNode; color: string }[] = [
  { type: 'start', label: 'Start', icon: <Play className="w-4 h-4" />, color: 'emerald' },
  { type: 'task', label: 'Task', icon: <ListTodo className="w-4 h-4" />, color: 'blue' },
  { type: 'approval', label: 'Approval', icon: <CheckSquare className="w-4 h-4" />, color: 'amber' },
  { type: 'automated', label: 'Automated', icon: <Settings className="w-4 h-4" />, color: 'violet' },
  { type: 'end', label: 'End', icon: <Flag className="w-4 h-4" />, color: 'slate' },
];

export function NodePalette({ workflows = [] }: { workflows?: WorkflowGraph[] }) {
  const loadWorkflow = useWorkflowStore(state => state.loadWorkflow);

  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const colorClasses: Record<string, string> = {
    emerald: 'border-l-emerald-500 hover:border-emerald-500',
    blue: 'border-l-blue-500 hover:border-blue-500',
    amber: 'border-l-amber-500 hover:border-amber-500',
    violet: 'border-l-violet-500 hover:border-violet-500',
    slate: 'border-l-slate-500 hover:border-slate-500',
  };

  return (
    <div className="w-[220px] bg-white border-r flex flex-col h-full">
      <div className="p-4 border-b font-semibold text-slate-800">Node Types</div>
      <div className="p-4 space-y-3 overflow-y-auto">
        {NODE_TYPES.map((node) => (
          <div
            key={node.type}
            onDragStart={(e) => onDragStart(e, node.type)}
            draggable
            className={cn(
              'flex items-center gap-3 p-3 bg-white border rounded-lg cursor-grab active:cursor-grabbing border-l-4 transition-colors shadow-sm hover:shadow-md',
              colorClasses[node.color]
            )}
          >
            <div className="text-slate-500">
              {node.icon}
            </div>
            <span className="font-medium text-sm text-slate-700">{node.label}</span>
          </div>
        ))}
      </div>

      {workflows.length > 0 && (
        <>
          <div className="p-4 border-t border-b font-semibold text-slate-800 bg-slate-50">Templates</div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {workflows.map(w => (
              <button
                key={w.id}
                onClick={() => loadWorkflow(w)}
                className="w-full text-left flex items-center gap-2 p-2.5 bg-white border rounded-lg hover:border-violet-300 hover:bg-violet-50 transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4 text-violet-500 shrink-0" />
                <span className="font-medium text-xs text-slate-700 truncate">{w.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
