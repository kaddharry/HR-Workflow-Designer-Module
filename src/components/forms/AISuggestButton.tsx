import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { toast } from 'sonner';
import { suggestNodeConfig } from '../../api/nodeAssist';
import { useWorkflowStore } from '../../store/workflowStore';
import type { NodeType, WorkflowNodeData } from '../../types/workflow';

interface AISuggestButtonProps {
  nodeId: string;
  nodeType: NodeType;
  currentData: Partial<WorkflowNodeData>;
  onSuggest: (suggested: Partial<WorkflowNodeData>) => void;
}

export function AISuggestButton({ nodeType, currentData, onSuggest }: AISuggestButtonProps) {
  const [loading, setLoading] = useState(false);
  const nodes = useWorkflowStore(state => state.nodes);
  const workflowName = useWorkflowStore(state => state.name);

  async function handleSuggest() {
    setLoading(true);
    try {
      const suggestion = await suggestNodeConfig(nodeType, workflowName, nodes, currentData);
      onSuggest(suggestion);
      toast.success('AI suggestions applied — review and save');
    } catch {
      toast.error('Could not reach AI assistant');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleSuggest}
      disabled={loading}
      className="gap-1.5 text-violet-600 border-violet-200 hover:bg-violet-50 w-full mb-4"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      {loading ? 'Thinking…' : '✨ Suggest with AI'}
    </Button>
  );
}
