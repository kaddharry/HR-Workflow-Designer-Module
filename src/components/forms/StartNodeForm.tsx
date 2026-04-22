import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { KeyValueFields } from './KeyValueFields';

export function StartNodeForm() {
  const { register, formState: { errors } } = useFormContext();

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input id="title" {...register('title')} placeholder="e.g. Start Onboarding" />
        {errors.title && (
          <p className="text-red-500 text-xs">{errors.title.message as string}</p>
        )}
      </div>

      <KeyValueFields name="metadata" label="Metadata" />
    </div>
  );
}
