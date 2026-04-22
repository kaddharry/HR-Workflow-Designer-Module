import { Controller, useFormContext } from 'react-hook-form';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const APPROVER_ROLES = ['Manager', 'HRBP', 'Director'] as const;

export function ApprovalNodeForm() {
  const { register, control, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} placeholder="e.g. Manager Approval" />
        {errors.title && (
          <p className="text-red-500 text-xs">{errors.title.message as string}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Approver Role</Label>
        <Controller
          name="approverRole"
          control={control}
          render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value as string}>
              <SelectTrigger>
                <SelectValue placeholder="Select approver role" />
              </SelectTrigger>
              <SelectContent>
                {APPROVER_ROLES.map(role => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="autoApproveThreshold">Auto-Approve Threshold (days)</Label>
        <Input
          id="autoApproveThreshold"
          type="number"
          min={0}
          {...register('autoApproveThreshold', { valueAsNumber: true })}
          placeholder="0"
        />
        <p className="text-xs text-slate-500">
          Days to wait before auto-approving. Set to 0 to require manual approval.
        </p>
      </div>
    </div>
  );
}
