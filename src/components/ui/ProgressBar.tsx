import { cn } from '../../lib/utils';

interface ProgressBarProps {
  value: number;
  className?: string;
  tone?: 'indigo' | 'green' | 'amber';
}

const tones = {
  indigo: 'bg-indigo-500',
  green: 'bg-emerald-500',
  amber: 'bg-amber-500',
};

export function ProgressBar({ value, className, tone = 'indigo' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-slate-100', className)}>
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', tones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
