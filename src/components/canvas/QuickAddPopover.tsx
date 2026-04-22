import { ClipboardList, UserCheck, Zap, Flag } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { NodeType } from '../../types/workflow';

const NODE_QUICK_ADD = [
  { type: 'task' as NodeType,      label: 'Task',       icon: ClipboardList, color: 'text-blue-500' },
  { type: 'approval' as NodeType,  label: 'Approval',   icon: UserCheck,     color: 'text-amber-500' },
  { type: 'automated' as NodeType, label: 'Automated',  icon: Zap,           color: 'text-violet-500' },
  { type: 'end' as NodeType,       label: 'End',        icon: Flag,          color: 'text-slate-500' },
] as const;

interface QuickAddPopoverProps {
  sourceNodeId: string;
  onClose: () => void;
}

export function QuickAddPopover({ sourceNodeId, onClose }: QuickAddPopoverProps) {
  const addConnectedNode = useWorkflowStore((s) => s.addConnectedNode);

  const handleAdd = (type: NodeType) => {
    addConnectedNode(sourceNodeId, type);
    onClose();
  };

  return (
    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50">
      <div className="bg-white border border-gray-200 rounded-xl shadow-xl p-2 min-w-[160px]">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1">
          Add connected
        </p>
        {NODE_QUICK_ADD.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.type}
              onClick={(e) => { e.stopPropagation(); handleAdd(item.type); }}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Icon className={`w-4 h-4 ${item.color}`} />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
