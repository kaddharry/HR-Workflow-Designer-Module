import { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Trash2, AlertCircle, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useSimulationStore } from '../../store/simulationStore';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/badge';
import { QuickAddPopover } from '../canvas/QuickAddPopover';

interface BaseNodeProps {
  id: string;
  selected: boolean;
  hasError: boolean;
  errorMessage?: string;
  typeLabel: string;
  icon?: React.ElementType;
  accentColor: string;
  children: React.ReactNode;
  handles?: 'source' | 'target' | 'both';
}

export function BaseNode({
  id, selected, hasError, errorMessage, typeLabel, icon: Icon, accentColor, children, handles = 'both'
}: BaseNodeProps) {
  const { deleteNode } = useWorkflowStore();
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Simulation animation state
  const activeNodeId = useSimulationStore((s) => s.activeNodeId);
  const completedNodeIds = useSimulationStore((s) => s.completedNodeIds);
  const errorNodeIds = useSimulationStore((s) => s.errorNodeIds);
  const isAnimating = useSimulationStore((s) => s.isAnimating);

  const isActive = activeNodeId === id;
  const isCompleted = completedNodeIds.includes(id);
  const isError = errorNodeIds.includes(id);

  // Connection-in-progress state
  const connectingNodeId = useUIStore((s) => s.connectingNodeId);
  const isDropTarget = !!connectingNodeId && connectingNodeId !== id;

  const colorClasses: Record<string, string> = {
    emerald: 'border-t-emerald-500',
    blue: 'border-t-blue-500',
    amber: 'border-t-amber-500',
    violet: 'border-t-violet-500',
    slate: 'border-t-slate-500',
  };

  const bgColorClasses: Record<string, string> = {
    emerald: 'bg-emerald-500',
    blue: 'bg-blue-500',
    amber: 'bg-amber-500',
    violet: 'bg-violet-500',
    slate: 'bg-slate-500',
  };

  // Simulation visual classes
  const simClass = cn({
    'ring-2 ring-violet-400 ring-offset-2 shadow-[0_0_20px_rgba(139,92,246,0.4)] animate-pulse': isActive,
    'ring-2 ring-emerald-400 ring-offset-2 shadow-[0_0_16px_rgba(16,185,129,0.35)] node-completing': isCompleted,
    'ring-2 ring-rose-400 ring-offset-2 shadow-[0_0_16px_rgba(244,63,94,0.35)]': isError,
    'opacity-40 transition-opacity duration-300': isAnimating && !isActive && !isCompleted && !isError,
  });

  // Connection drop target glow
  const dropTargetClass = isDropTarget
    ? 'ring-2 ring-indigo-300 ring-offset-2 animate-pulse'
    : '';

  return (
    <div className={cn(
      'group relative min-w-[280px] rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200',
      'border-t-[6px]',
      colorClasses[accentColor] || 'border-t-gray-500',
      // Normal selected state (only when not in simulation)
      !isAnimating && selected ? 'ring-2 ring-violet-500 ring-offset-2 shadow-md' : '',
      !isAnimating && !selected ? 'hover:shadow-md' : '',
      hasError && !isAnimating ? 'ring-2 ring-red-500 ring-offset-2' : '',
      simClass,
      dropTargetClass,
    )}>
      {/* Target handle */}
      {(handles === 'both' || handles === 'target') && (
        <Handle
          type="target"
          position={Position.Top}
          style={{
            width: 14,
            height: 14,
            background: 'white',
            border: '2px solid #6366F1',
            opacity: 0,
            transition: 'opacity 0.15s, transform 0.15s',
          }}
          className="group-hover:!opacity-100"
        />
      )}

      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {Icon && (
            <div className={cn('p-1.5 rounded-md shadow-sm text-white', bgColorClasses[accentColor] || 'bg-gray-500')}>
              <Icon className="w-3.5 h-3.5" />
            </div>
          )}
          <Badge variant="outline" className="font-mono text-[10px] tracking-wider uppercase text-slate-500 border-slate-200 bg-slate-50">
            {typeLabel}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Simulation status icons */}
          {isActive && <Loader2 className="animate-spin text-violet-500 h-4 w-4" />}
          {isCompleted && <CheckCircle2 className="text-emerald-500 h-4 w-4" />}
          {isError && <XCircle className="text-rose-500 h-4 w-4" />}

          {hasError && errorMessage && !isAnimating && (
            <div className="flex items-center text-red-500" title={errorMessage}>
              <AlertCircle className="w-4 h-4" />
            </div>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); deleteNode(id); }}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="text-sm">
        {children}
      </div>

      {/* Source handle */}
      {(handles === 'both' || handles === 'source') && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{
            width: 14,
            height: 14,
            background: '#6366F1',
            border: '2px solid white',
            boxShadow: '0 0 0 2px #6366F1',
            opacity: 0,
            transition: 'opacity 0.15s, transform 0.15s',
          }}
          className="group-hover:!opacity-100"
        />
      )}

      {/* Quick-add "+" button (Feature 6) — only show on source-capable nodes */}
      {(handles === 'both' || handles === 'source') && (
        <div
          className={cn(
            'absolute -bottom-9 left-1/2 -translate-x-1/2',
            'opacity-0 group-hover:opacity-100 transition-opacity duration-150',
            'z-10'
          )}
        >
          <button
            onClick={(e) => { e.stopPropagation(); setShowQuickAdd(!showQuickAdd); }}
            className="w-7 h-7 rounded-full bg-white border-2 border-indigo-400
                       text-indigo-500 flex items-center justify-center
                       shadow-md hover:bg-indigo-50 hover:scale-110
                       transition-transform duration-100 text-sm font-bold"
          >
            +
          </button>

          {showQuickAdd && (
            <QuickAddPopover
              sourceNodeId={id}
              onClose={() => setShowQuickAdd(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
