import { useWorkflowStore } from '../../store/workflowStore';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../lib/utils';
import type { EdgeStyleData } from '../../types/workflow';

const PRESET_COLORS = [
  { label: 'Slate',   value: '#64748B' },
  { label: 'Blue',    value: '#3B82F6' },
  { label: 'Emerald', value: '#10B981' },
  { label: 'Amber',   value: '#F59E0B' },
  { label: 'Rose',    value: '#F43F5E' },
  { label: 'Violet',  value: '#8B5CF6' },
  { label: 'Teal',    value: '#14B8A6' },
] as const;

const STROKE_STYLES = [
  { label: 'Solid', value: 'solid' as const, icon: '━' },
  { label: 'Dashed', value: 'dashed' as const, icon: '╌' },
  { label: 'Dotted', value: 'dotted' as const, icon: '┈' },
] as const;

const THICKNESSES = [
  { label: 'Thin', value: 2 },
  { label: 'Med', value: 3 },
  { label: 'Thick', value: 5 },
] as const;

interface EdgeToolbarProps {
  edgeMidpoint: { x: number; y: number } | null;
}

export function EdgeToolbar({ edgeMidpoint }: EdgeToolbarProps) {
  const selectedEdgeId = useUIStore((s) => s.selectedEdgeId);
  const updateEdgeStyle = useWorkflowStore((s) => s.updateEdgeStyle);
  const edges = useWorkflowStore((s) => s.edges);

  if (!selectedEdgeId || !edgeMidpoint) return null;

  const edge = edges.find((e) => e.id === selectedEdgeId);
  if (!edge) return null;

  const data = (edge.data ?? {}) as EdgeStyleData;
  const currentColor = data.color ?? '#64748B';
  const currentStyle = data.strokeStyle ?? 'solid';
  const currentWidth = data.strokeWidth ?? 2;

  return (
    <div
      className="absolute z-50 pointer-events-auto"
      style={{
        left: edgeMidpoint.x,
        top: edgeMidpoint.y - 50,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <div className="flex items-center gap-1 bg-white border border-gray-200 shadow-lg rounded-full px-3 py-1.5">
        {/* Color swatches */}
        <div className="flex items-center gap-1">
          {PRESET_COLORS.map((c) => (
            <button
              key={c.value}
              title={c.label}
              onClick={() => updateEdgeStyle(selectedEdgeId, { color: c.value })}
              className={cn(
                'w-5 h-5 rounded-full border-2 transition-transform hover:scale-110',
                currentColor === c.value
                  ? 'border-slate-800 scale-110'
                  : 'border-transparent'
              )}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>

        <div className="w-px h-5 bg-gray-200 mx-1.5" />

        {/* Stroke style */}
        <div className="flex items-center gap-0.5">
          {STROKE_STYLES.map((s) => (
            <button
              key={s.value}
              title={s.label}
              onClick={() => updateEdgeStyle(selectedEdgeId, { strokeStyle: s.value })}
              className={cn(
                'px-1.5 py-0.5 rounded text-xs font-mono transition-colors',
                currentStyle === s.value
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              )}
            >
              {s.icon}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-gray-200 mx-1.5" />

        {/* Thickness */}
        <div className="flex items-center gap-0.5">
          {THICKNESSES.map((t) => (
            <button
              key={t.value}
              title={t.label}
              onClick={() => updateEdgeStyle(selectedEdgeId, { strokeWidth: t.value })}
              className={cn(
                'px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors',
                currentWidth === t.value
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-500 hover:bg-slate-100'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
