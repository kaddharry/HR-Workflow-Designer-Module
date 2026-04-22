import { BaseEdge, getSmoothStepPath } from '@xyflow/react';
import type { EdgeProps } from '@xyflow/react';
import { useSimulationStore } from '../../../store/simulationStore';
import type { EdgeStyleData } from '../../../types/workflow';

export function StyledEdge(props: EdgeProps) {
  const {
    id, sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition, selected,
    source, target,
  } = props;

  const data = (props.data ?? {}) as EdgeStyleData;

  const [edgePath] = getSmoothStepPath({
    sourceX, sourceY, sourcePosition,
    targetX, targetY, targetPosition,
    borderRadius: 16,
  });

  const color = data.color ?? '#94A3B8';
  const strokeWidth = data.strokeWidth ?? 2;
  const strokeStyle = data.strokeStyle ?? 'solid';

  const strokeDasharray =
    strokeStyle === 'dashed' ? '8 4' :
    strokeStyle === 'dotted' ? '2 4' :
    undefined;

  // Simulation flow animation
  const activeNodeId = useSimulationStore((s) => s.activeNodeId);
  const completedNodeIds = useSimulationStore((s) => s.completedNodeIds);
  const isFlowing = completedNodeIds.includes(source) && activeNodeId === target;

  return (
    <>
      {/* Invisible thick hit target so edge is easy to click */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={20}
        style={{ cursor: 'pointer' }}
      />
      <BaseEdge
        path={edgePath}
        style={{
          stroke: selected ? '#6366F1' : color,
          strokeWidth: selected ? strokeWidth + 1 : strokeWidth,
          strokeDasharray,
          filter: selected ? 'drop-shadow(0 0 4px rgba(99,102,241,0.5))' : undefined,
          transition: 'stroke 0.2s, stroke-width 0.2s',
        }}
        markerEnd={`url(#arrow-${id})`}
      />
      {/* Animated flow dash during simulation */}
      {isFlowing && (
        <path
          d={edgePath}
          fill="none"
          stroke="#8B5CF6"
          strokeWidth={3}
          strokeDasharray="8 8"
          style={{ animation: 'flowDash 0.6s linear infinite' }}
        />
      )}
      {/* Custom arrowhead matching the edge color */}
      <defs>
        <marker
          id={`arrow-${id}`}
          markerWidth="10"
          markerHeight="10"
          refX="8"
          refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path
            d="M0,0 L0,6 L9,3 z"
            fill={selected ? '#6366F1' : color}
            style={{ transition: 'fill 0.2s' }}
          />
        </marker>
      </defs>
    </>
  );
}
