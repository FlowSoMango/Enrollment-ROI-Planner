'use client';

import { cn } from '@/lib/utils';

interface ToggleProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

export default function Toggle({
  label,
  description,
  checked,
  onChange,
  className,
}: ToggleProps) {
  return (
    <label className={cn('flex items-start gap-3 cursor-pointer group', className)}>
      <div className="relative flex-shrink-0 mt-0.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className={cn(
          'w-11 h-6 rounded-full transition-colors duration-200',
          'bg-navy-700 peer-checked:bg-teal-500'
        )} />
        <div className={cn(
          'absolute left-0.5 top-0.5 w-5 h-5 rounded-full transition-transform duration-200',
          'bg-white shadow-md',
          'peer-checked:translate-x-5'
        )} />
      </div>
      <div>
        <div className="text-sm font-medium text-navy-200 group-hover:text-white transition-colors">
          {label}
        </div>
        {description && (
          <div className="text-sm text-navy-500">{description}</div>
        )}
      </div>
    </label>
  );
}
