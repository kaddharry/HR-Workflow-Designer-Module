import { Play } from 'lucide-react';
import type { WorkflowNode } from '../../types/workflow';
import type { StartNodeData } from '../../types/workflow';

interface StartNodePickerProps {
  startNodes: WorkflowNode[];
  onSelect: (nodeId: string) => void;
  onCancel: () => void;
}

export function StartNodePicker({ startNodes, onSelect, onCancel }: StartNodePickerProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Play className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-800">
              Select a Start Node
            </h3>
            <p className="text-xs text-slate-500">
              Multiple start nodes found. Choose which flow to simulate.
            </p>
          </div>
        </div>

        <div className="space-y-2 mb-5">
          {startNodes.map((node) => {
            const data = node.data as StartNodeData;
            return (
              <button
                key={node.id}
                onClick={() => onSelect(node.id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200
                           hover:border-violet-300 hover:bg-violet-50 transition-all text-left group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0
                                group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <Play className="w-4 h-4 text-emerald-600 group-hover:text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">
                    {data.title || 'Untitled Start'}
                  </p>
                  {data.metadata && data.metadata.length > 0 && (
                    <p className="text-[11px] text-slate-400">
                      {data.metadata.length} metadata field{data.metadata.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {node.id.slice(0, 8)}…
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onCancel}
          className="w-full py-2 text-sm text-slate-500 hover:text-slate-700
                     border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
