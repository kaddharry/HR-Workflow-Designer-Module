import { useState, useEffect, useCallback } from 'react';
import { Lightbulb, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

const TIPS = [
  { emoji: '🖱️', text: 'Double-click a node to quickly edit its details' },
  { emoji: '🔗', text: 'Hover a node to reveal connection handles, then drag to connect' },
  { emoji: '➕', text: 'Use the + button below a node to instantly add a connected step' },
  { emoji: '🎨', text: 'Click any edge to change its color, style, and thickness' },
  { emoji: '⌨️', text: 'Press Delete to remove selected nodes or edges' },
  { emoji: '↩️', text: 'Ctrl+Z to undo, Ctrl+Shift+Z to redo any action' },
  { emoji: '📦', text: 'Hold Ctrl and drag to select multiple nodes, then move or delete them together' },
  { emoji: '🔄', text: 'Click Auto-Layout for a clean, organized node arrangement' },
  { emoji: '✅', text: 'Hit Validate to check for orphan nodes and missing connections' },
  { emoji: '▶️', text: 'Run Simulate to watch your workflow execute step-by-step' },
  { emoji: '📁', text: 'Export your workflow as JSON and import it on another device' },
  { emoji: '🎯', text: 'Switch between Dots, Grid, or Plain canvas background' },
  { emoji: '🖐️', text: 'Click and drag the background to pan the canvas' },
  { emoji: '🔍', text: 'Use Ctrl+Scroll to zoom in and out of the canvas' },
  { emoji: '🏁', text: 'Every workflow needs at least one Start and one End node' },
] as const;

export function TipsWidget() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [fade, setFade] = useState(true);

  const nextTip = useCallback(() => {
    setFade(false);
    setTimeout(() => {
      setCurrentIdx((prev) => (prev + 1) % TIPS.length);
      setFade(true);
    }, 150);
  }, []);

  // Auto-rotate every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextTip, 5000);
    return () => clearInterval(timer);
  }, [nextTip]);

  if (!isVisible) return null;

  const tip = TIPS[currentIdx];

  return (
    <div className="absolute bottom-4 left-4 z-20 max-w-[280px]">
      <div
        className="bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-lg p-3 cursor-pointer hover:shadow-xl transition-shadow group"
        onClick={nextTip}
      >
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Tip {currentIdx + 1}/{TIPS.length}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); setIsVisible(false); }}
                className="text-[10px] text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>
            <p className={cn(
              'text-xs text-slate-600 leading-relaxed transition-opacity duration-150',
              fade ? 'opacity-100' : 'opacity-0'
            )}>
              {tip.emoji} {tip.text}
            </p>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-1 group-hover:text-slate-500 transition-colors" />
        </div>
        {/* Progress bar */}
        <div className="mt-2 h-0.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-400 rounded-full transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / TIPS.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
