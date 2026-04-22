import { Controller, useFormContext } from 'react-hook-form';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';

export function EndNodeForm() {
  const { register, control } = useFormContext();

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="endMessage">End Message</Label>
        <textarea
          id="endMessage"
          {...register('endMessage')}
          placeholder="e.g. Workflow completed successfully"
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="flex items-center gap-3">
        <Controller
          name="showSummary"
          control={control}
          render={({ field }) => (
            <Switch
              checked={field.value as boolean}
              onCheckedChange={field.onChange}
              id="showSummary"
            />
          )}
        />
        <Label htmlFor="showSummary">Show summary on completion</Label>
      </div>
    </div>
  );
}
