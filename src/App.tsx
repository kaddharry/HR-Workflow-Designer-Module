import { useEffect, useState, useRef } from 'react';
import { NodePalette } from './components/canvas/NodePalette';
import { WorkflowCanvas } from './components/canvas/WorkflowCanvas';
import { NodeFormPanel } from './components/forms/NodeFormPanel';
import { SandboxPanel } from './components/sandbox/SandboxPanel';
import { useWorkflowStore } from './store/workflowStore';
import { getWorkflows } from './api/workflows';
import { Toaster } from './components/ui/sonner';
import { TipsWidget } from './components/canvas/TipsWidget';
import { WorkflowGraphSchema } from './types/workflow';
import type { WorkflowGraph } from './types/workflow';
import { Loader2, Upload, Download, Workflow } from 'lucide-react';
import { Button } from './components/ui/button';
import { toast } from 'sonner';

export default function App() {
  const loadWorkflow = useWorkflowStore(state => state.loadWorkflow);
  const serializeGraph = useWorkflowStore(state => state.serializeGraph);
  const undo = useWorkflowStore(state => state.undo);
  const redo = useWorkflowStore(state => state.redo);
  const [loading, setLoading] = useState(true);
  const [availableWorkflows, setAvailableWorkflows] = useState<WorkflowGraph[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadInitial() {
      try {
        const workflows = await getWorkflows();
        setAvailableWorkflows(workflows);
        if (workflows.length > 0) {
          loadWorkflow(workflows[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, [loadWorkflow]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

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
        const parsed = WorkflowGraphSchema.safeParse(JSON.parse(e.target!.result as string));
        if (parsed.success) {
          loadWorkflow(parsed.data);
          toast.success('Workflow imported');
        } else {
          toast.error('Invalid workflow file');
        }
      } catch {
        toast.error('Could not parse file');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#F7F7F5]">
        <Loader2 className="w-8 h-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F7F7F5] overflow-hidden font-sans">
      <header className="h-14 bg-white border-b flex items-center px-6 justify-between shrink-0 z-10 relative shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-violet-600 text-white flex items-center justify-center shadow-sm">
            <Workflow className="w-5 h-5" />
          </div>
          <h1 className="font-semibold text-slate-800 text-lg">HR Workflow Designer</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-2 text-slate-600">
            <Upload className="w-4 h-4" /> Import
          </Button>
          <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
          <Button variant="ghost" size="sm" onClick={handleExport} className="gap-2 text-slate-600">
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        <NodePalette workflows={availableWorkflows} />
        <WorkflowCanvas />
        <NodeFormPanel />
        <SandboxPanel />
        <TipsWidget />
      </div>
      
      <Toaster position="top-center" richColors />
    </div>
  );
}
