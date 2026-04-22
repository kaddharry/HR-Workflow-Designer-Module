import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod';

import { useWorkflowStore } from '../../store/workflowStore';
import { useUIStore } from '../../store/uiStore';
import { AISuggestButton } from './AISuggestButton';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';

import { StartNodeForm } from './StartNodeForm';
import { TaskNodeForm } from './TaskNodeForm';
import { ApprovalNodeForm } from './ApprovalNodeForm';
import { AutomatedNodeForm } from './AutomatedNodeForm';
import { EndNodeForm } from './EndNodeForm';

import {
  StartNodeSchema, TaskNodeSchema, ApprovalNodeSchema,
  AutomatedNodeSchema, EndNodeSchema,
} from '../../types/workflow';
import type { WorkflowNodeData } from '../../types/workflow';

/** Schema map: nodeType → Zod schema */
const schemaMap: Record<string, ZodType> = {
  start: StartNodeSchema,
  task: TaskNodeSchema,
  approval: ApprovalNodeSchema,
  automated: AutomatedNodeSchema,
  end: EndNodeSchema,
};

/** Form component map: nodeType → form component */
const formComponentMap: Record<string, React.ComponentType> = {
  start: StartNodeForm,
  task: TaskNodeForm,
  approval: ApprovalNodeForm,
  automated: AutomatedNodeForm,
  end: EndNodeForm,
};

// ─────────────────────────────────────────────────────
// NodeFormPanel — right‑side panel wrapper
// ─────────────────────────────────────────────────────

export function NodeFormPanel() {
  const { selectedNodeId, isPanelOpen, selectNode } = useUIStore();
  const { nodes, updateNodeData } = useWorkflowStore();
  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  if (!isPanelOpen || !selectedNode) return null;

  return (
    <div className="w-[320px] bg-white border-l flex flex-col h-full shadow-xl z-20 transition-transform duration-300">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-slate-800">Configure Node</h3>
        <Button variant="ghost" size="icon" onClick={() => selectNode(null)}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        <NodeForm
          key={selectedNode.id}
          node={selectedNode}
          onUpdate={(data) => updateNodeData(selectedNode.id, data)}
        />
      </ScrollArea>
    </div>
  );
}

// ─────────────────────────────────────────────────────
// NodeForm — resolves the correct sub‑form by nodeType
// ─────────────────────────────────────────────────────

interface NodeFormProps {
  node: { id: string; type?: string; data: Record<string, unknown> };
  onUpdate: (data: Partial<WorkflowNodeData>) => void;
}

function NodeForm({ node, onUpdate }: NodeFormProps) {
  const nodeType = (node.data.type as string) || node.type || 'task';
  const schema = schemaMap[nodeType] || TaskNodeSchema;
  const FormComponent = formComponentMap[nodeType] || TaskNodeForm;

  const methods = useForm<Record<string, unknown>>({
    // @ts-expect-error zodResolver type definitions conflict with our dynamic schema union
    resolver: zodResolver(schema),
    defaultValues: node.data as Record<string, unknown>,
  });

  // Reset form when selected node changes
  useEffect(() => {
    methods.reset(node.data as Record<string, unknown>);
  }, [node.id, node.data, methods]);

  const onSubmit = (data: Record<string, unknown>) => {
    onUpdate({ ...data, type: nodeType } as Partial<WorkflowNodeData>);
  };

  const handleSuggest = (suggestion: Partial<WorkflowNodeData>) => {
    Object.entries(suggestion).forEach(([key, value]) => {
      methods.setValue(key, value, { shouldValidate: true, shouldDirty: true });
    });
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
        {/* AI Suggest */}
        <AISuggestButton
          nodeId={node.id}
          nodeType={nodeType as 'start' | 'task' | 'approval' | 'automated' | 'end'}
          currentData={methods.getValues() as Partial<WorkflowNodeData>}
          onSuggest={handleSuggest}
        />

        {/* Render the correct form */}
        <FormComponent />

        <Separator className="my-4" />
        <Button type="submit" className="w-full">Save Changes</Button>
      </form>
    </FormProvider>
  );
}
