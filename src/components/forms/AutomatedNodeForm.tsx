import { useEffect, useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { getAutomations } from '../../api/automations';
import type { Automation } from '../../types/workflow';
import { Loader2 } from 'lucide-react';

export function AutomatedNodeForm() {
  const { register, control, setValue, formState: { errors } } = useFormContext();
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [loading, setLoading] = useState(true);

  // Watch the actionId to dynamically render param fields
  const actionId = useWatch({ control, name: 'actionId' });

  // Fetch automations on mount
  useEffect(() => {
    let cancelled = false;
    getAutomations()
      .then(data => { if (!cancelled) setAutomations(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Get the selected automation's param definitions
  const selectedAutomation = automations.find(a => a.id === actionId);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} placeholder="e.g. Send Welcome Email" />
        {errors.title && (
          <p className="text-red-500 text-xs">{errors.title.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Action</Label>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-slate-500 py-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading automations...
          </div>
        ) : (
          <Controller
            name="actionId"
            control={control}
            render={({ field }) => (
              <Select 
                onValueChange={(val) => {
                  field.onChange(val);
                  // Wipe old parameters when user manually changes action
                  const newAuto = automations.find(a => a.id === val);
                  const emptyParams: Record<string, string> = {};
                  if (newAuto) {
                    newAuto.params.forEach(p => emptyParams[p] = '');
                  }
                  setValue('actionParams', emptyParams, { shouldDirty: true });
                }} 
                value={field.value as string}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select an automation action" />
                </SelectTrigger>
                <SelectContent>
                  {automations.map(auto => (
                    <SelectItem key={auto.id} value={auto.id}>{auto.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
        {errors.actionId && (
          <p className="text-red-500 text-xs">{errors.actionId.message as string}</p>
        )}
      </div>

      {/* Dynamic param fields based on selected automation */}
      {selectedAutomation && selectedAutomation.params.length > 0 && (
        <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-3">
          <Label className="text-slate-600 text-xs uppercase tracking-wider">
            Action Parameters
          </Label>
          {selectedAutomation.params.map(paramKey => (
            <div key={paramKey} className="space-y-1">
              <Label htmlFor={`actionParams.${paramKey}`} className="text-sm capitalize">
                {paramKey.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ')}
              </Label>
              <Input
                id={`actionParams.${paramKey}`}
                {...register(`actionParams.${paramKey}`)}
                placeholder={`Enter ${paramKey}`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
