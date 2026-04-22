import { useRef, useState } from 'react';
import {
  Undo2, Redo2, CheckCircle, LayoutTemplate, PlayCircle,
  Download, Upload, Grip, Grid3X3, Square,
} from 'lucide-react';
import { Button } from '../ui/button';
import { useWorkflowStore } from '../../store/workflowStore';
import { useUIStore } from '../../store/uiStore';
import { useSimulationStore } from '../../store/simulationStore';
import { useWorkflowValidation } from '../../hooks/useWorkflowValidation';
import { useAutoLayout } from '../../hooks/useAutoLayout';
import { postSimulate } from '../../api/simulate';
import { WorkflowGraphSchema } from '../../types/workflow';
import type { SimulationStep, WorkflowNode } from '../../types/workflow';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { StartNodePicker } from './StartNodePicker';

type BackgroundMode = 'dots' | 'grid' | 'none';

const BG_MODES: { value: BackgroundMode; icon: React.ElementType; label: string }[] = [
  { value: 'dots',  icon: Grip,    label: 'Dots' },
  { value: 'grid',  icon: Grid3X3, label: 'Grid' },
  { value: 'none',  icon: Square,  label: 'Plain' },
];

// Simulation wave playback helper
async function playSimulationAnimation(steps: SimulationStep[]) {
  const store = useSimulationStore.getState();
  store.resetAnimation();
  store.setIsAnimating(true);

  for (const step of steps) {
    useSimulationStore.getState().setActiveNode(step.nodeId);
    await new Promise((r) => setTimeout(r, 800));
    if (step.status === 'error') {
      useSimulationStore.getState().markError(step.nodeId);
    } else {
      useSimulationStore.getState().markCompleted(step.nodeId);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  useSimulationStore.getState().setActiveNode(null);
  useSimulationStore.getState().setIsAnimating(false);
}

export function CanvasToolbar() {
  const { undo, redo, history, future, serializeGraph, loadWorkflow } = useWorkflowStore();
  const nodes = useWorkflowStore((s) => s.nodes);
  const { setValidationErrors } = useUIStore();
  const backgroundMode = useUIStore((s) => s.backgroundMode);
  const setBackgroundMode = useUIStore((s) => s.setBackgroundMode);
  const setSimStatus = useSimulationStore(state => state.setStatus);
  const setResult = useSimulationStore(state => state.setResult);
  const isAnimating = useSimulationStore(state => state.isAnimating);
  const { validate } = useWorkflowValidation();
  const { applyLayout } = useAutoLayout();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Start node picker state
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [pendingStartNodes, setPendingStartNodes] = useState<WorkflowNode[]>([]);

  const handleValidate = () => {
    const errors = validate();
    setValidationErrors(errors);
    if (errors.filter(e => e.severity === 'error').length === 0) {
      toast.success(`Validation passed${errors.length > 0 ? ` with ${errors.length} warning(s)` : ''}`);
    } else {
      toast.error(`Found ${errors.filter(e => e.severity === 'error').length} error(s)`);
    }
  };

  const runSimulation = async (selectedStartNodeId?: string) => {
    // Reset any previous animation
    useSimulationStore.getState().resetAnimation();

    try {
      setSimStatus('running');
      const graph = serializeGraph();
      const result = await postSimulate(graph, selectedStartNodeId);
      setResult(result);

      if (result.status === 'success') toast.success('Simulation complete');
      else toast.error(result.errorMessage || 'Simulation failed');

      // Play wave animation
      if (result.steps.length > 0) {
        await playSimulationAnimation(result.steps);
      }
    } catch {
      toast.error('Simulation error');
      setSimStatus('error');
    }
  };

  const handleSimulate = async () => {
    // Validate first
    const errors = validate();
    setValidationErrors(errors);
    if (errors.filter(e => e.severity === 'error').length > 0) {
      toast.error('Workflow has validation errors, but proceeding with simulation');
    }

    // Check if multiple start nodes exist
    const startNodes = nodes.filter((n) => n.type === 'start');
    if (startNodes.length > 1) {
      // Show start node picker
      setPendingStartNodes(startNodes);
      setShowStartPicker(true);
      return;
    }

    await runSimulation(startNodes.length === 1 ? startNodes[0].id : undefined);
  };

  const handleStartNodeSelected = async (_nodeId: string) => {
    setShowStartPicker(false);
    setPendingStartNodes([]);
    // Proceed with simulation (the API uses BFS from start nodes internally)
    await runSimulation(_nodeId);
  };

  const handleExport = () => {
    const graph = serializeGraph();
    const blob = new Blob([JSON.stringify(graph, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${graph.name.replace(/\s+/g, '-').toLowerCase()}.workflow.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workflow exported');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = WorkflowGraphSchema.safeParse(
          JSON.parse(e.target!.result as string)
        );
        if (parsed.success) {
          loadWorkflow(parsed.data);
          toast.success('Workflow imported successfully');
        } else {
          toast.error('Invalid workflow file format');
        }
      } catch {
        toast.error('Could not parse workflow file');
      }
    };
    reader.readAsText(file);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAutoLayout = () => {
    applyLayout();
    toast.success('Layout applied');
  };

  return (
    <>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white/90 backdrop-blur border rounded-lg p-1.5 shadow-sm">
        <Button variant="ghost" size="icon" onClick={undo} disabled={history.length === 0} title="Undo (Ctrl+Z)">
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={redo} disabled={future.length === 0} title="Redo (Ctrl+Shift+Z)">
          <Redo2 className="w-4 h-4" />
        </Button>
        
        <div className="w-px h-6 bg-slate-200 mx-1" />
        
        <Button variant="ghost" size="sm" onClick={handleValidate} className="gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" /> Validate
        </Button>
        
        <Button variant="ghost" size="sm" onClick={handleAutoLayout} className="gap-2">
          <LayoutTemplate className="w-4 h-4" /> Auto-Layout
        </Button>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        {/* Background mode toggle */}
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
          {BG_MODES.map((mode) => {
            const ModeIcon = mode.icon;
            return (
              <button
                key={mode.value}
                title={mode.label}
                onClick={() => setBackgroundMode(mode.value)}
                className={cn(
                  'p-1 rounded-md transition-all',
                  backgroundMode === mode.value
                    ? 'bg-white shadow-sm text-gray-900'
                    : 'text-gray-400 hover:text-gray-600'
                )}
              >
                <ModeIcon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Button
          variant="default"
          size="sm"
          onClick={handleSimulate}
          disabled={isAnimating}
          className="gap-2 bg-violet-600 hover:bg-violet-700"
        >
          <PlayCircle className="w-4 h-4" /> {isAnimating ? 'Running…' : 'Simulate'}
        </Button>

        <div className="w-px h-6 bg-slate-200 mx-1" />

        <Button variant="ghost" size="icon" onClick={() => fileInputRef.current?.click()} title="Import">
          <Upload className="w-4 h-4" />
        </Button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />

        <Button variant="ghost" size="icon" onClick={handleExport} title="Export">
          <Download className="w-4 h-4" />
        </Button>
      </div>

      {/* Start node picker modal */}
      {showStartPicker && (
        <StartNodePicker
          startNodes={pendingStartNodes}
          onSelect={handleStartNodeSelected}
          onCancel={() => { setShowStartPicker(false); setPendingStartNodes([]); }}
        />
      )}
    </>
  );
}
