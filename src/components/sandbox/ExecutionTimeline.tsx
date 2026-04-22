import type { SimulationStep } from '../../types/workflow';
import { cn } from '../../lib/utils';
import { CheckCircle2, AlertCircle, Clock, XCircle, SkipForward } from 'lucide-react';

interface ExecutionTimelineProps {
  steps: SimulationStep[];
}

export function ExecutionTimeline({ steps }: ExecutionTimelineProps) {
  if (!steps.length) return null;

  return (
    <div className="space-y-4">
      {steps.map((step, idx) => (
        <div key={idx} className="flex items-start gap-4 text-sm font-mono relative">
          {idx !== steps.length - 1 && (
            <div className="absolute left-2.5 top-6 bottom-[-16px] w-px bg-slate-200" />
          )}
          
          <div className="mt-0.5 relative bg-white z-10">
            {step.status === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
            {step.status === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
            {step.status === 'warning' && <AlertCircle className="w-5 h-5 text-amber-500" />}
            {step.status === 'skipped' && <SkipForward className="w-5 h-5 text-slate-400" />}
            {(step.status === 'pending' || step.status === 'running') && <Clock className="w-5 h-5 text-blue-500 animate-pulse" />}
          </div>

          <div className="flex-1 space-y-1 pb-2">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 text-xs w-16">
                {new Date(step.timestamp).toLocaleTimeString([], { hour12: false })}
              </span>
              <span className="font-semibold text-slate-700">{step.label}</span>
              <span className={cn(
                "text-xs px-1.5 py-0.5 rounded-full border",
                step.status === 'success' && "bg-emerald-50 border-emerald-200 text-emerald-700",
                step.status === 'error' && "bg-red-50 border-red-200 text-red-700",
                step.status === 'warning' && "bg-amber-50 border-amber-200 text-amber-700",
                step.status === 'skipped' && "bg-slate-50 border-slate-200 text-slate-700",
                (step.status === 'pending' || step.status === 'running') && "bg-blue-50 border-blue-200 text-blue-700"
              )}>
                {step.status}
              </span>
            </div>
            {step.message && (
              <div className="text-slate-600 ml-19 text-xs">{step.message}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
