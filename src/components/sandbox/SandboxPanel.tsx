import { useState } from 'react';
import { ChevronUp, ChevronDown, Activity, Sparkles, AlertTriangle, XCircle, CheckCircle2 } from 'lucide-react';
import { useSimulationStore } from '../../store/simulationStore';
import { ExecutionTimeline } from './ExecutionTimeline';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '../../lib/utils';
import { useWorkflowValidation } from '../../hooks/useWorkflowValidation';

export function SandboxPanel() {
  const [isOpen, setIsOpen] = useState(true);
  const { status, steps, insights } = useSimulationStore();
  const { validate } = useWorkflowValidation();

  if (status === 'idle') return null;

  const errors = validate();

  return (
    <div className={cn(
      "absolute bottom-0 left-0 right-0 bg-white border-t transition-all duration-300 flex flex-col shadow-xl z-20",
      isOpen ? "h-[320px]" : "h-12"
    )}>
      <div 
        className="h-12 flex items-center justify-between px-4 border-b cursor-pointer hover:bg-slate-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <Activity className="w-4 h-4 text-violet-600" />
          Simulation Sandbox
          {status === 'running' && <span className="ml-2 text-xs text-blue-500 animate-pulse">Running...</span>}
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8 pointer-events-none">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </Button>
      </div>

      {isOpen && (
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Structural Validation Summary */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-800 text-sm">Structural Validation</h4>
              {errors.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 border border-emerald-100 p-2.5 rounded-md">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>✓ Structure valid</span>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {errors.map((error, idx) => (
                    <div 
                      key={idx} 
                      className={cn(
                        "flex items-start gap-2 text-sm p-2.5 rounded-md border",
                        error.severity === 'error' 
                          ? "bg-red-50 border-red-100 text-red-700" 
                          : "bg-amber-50 border-amber-100 text-amber-700"
                      )}
                    >
                      {error.severity === 'error' ? (
                        <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                      )}
                      <span>{error.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {insights && (
              <div className="bg-violet-50 border border-violet-100 rounded-lg p-4 flex gap-3">
                <Sparkles className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-medium text-violet-900 text-sm mb-1">Claude Insights</h4>
                  <p className="text-violet-800 text-sm">{insights}</p>
                </div>
              </div>
            )}
            
            <div>
              <h4 className="font-semibold text-slate-800 text-sm mb-3">Simulation Timeline</h4>
              <ExecutionTimeline steps={steps} />
            </div>
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
