import { useFieldArray, useFormContext } from 'react-hook-form';
import { X, Plus } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface KeyValueFieldsProps {
  name: string;
  label: string;
}

export function KeyValueFields({ name, label }: KeyValueFieldsProps) {
  const { control, register } = useFormContext();
  const { fields, append, remove } = useFieldArray({ control, name });

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {fields.map((field, index) => (
        <div key={field.id} className="flex gap-2 items-center">
          <Input
            placeholder="Key"
            {...register(`${name}.${index}.key`)}
            className="flex-1"
          />
          <Input
            placeholder="Value"
            {...register(`${name}.${index}.value`)}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => remove(index)}
            className="shrink-0 h-8 w-8 text-slate-400 hover:text-red-500"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => append({ key: '', value: '' })}
        className="gap-1.5 text-xs"
      >
        <Plus className="h-3 w-3" /> Add {label.replace(/s$/, '')}
      </Button>
    </div>
  );
}
