import React from 'react';
import { cn } from '../lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  color?: 'cobalt' | 'sage' | 'amber' | 'rose' | 'semantic';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  showLabel = false,
  color = 'semantic',
  size = 'md',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, max > 0 ? (value / max) * 100 : 0));

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  }[size];

  const barColor = {
    cobalt: 'bg-cobalt',
    sage: 'bg-sage',
    amber: 'bg-amber-600',
    rose: 'bg-rose-600',
    semantic:
      percentage >= 80
        ? 'bg-sage'
        : percentage >= 50
          ? 'bg-amber-600'
          : 'bg-rose-600',
  }[color];

  return (
    <div className={cn('w-full', className)}>
      <div className={cn('w-full bg-rule/60 rounded-full overflow-hidden', sizeClasses)}>
        <div
          className={cn('h-full transition-all duration-300 ease-out rounded-full', barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel ? (
        <div className="flex justify-between items-center text-xs text-ink-muted mt-1.5 font-medium tabular-nums">
          <span>{percentage.toFixed(1)}%</span>
          <span>100%</span>
        </div>
      ) : null}
    </div>
  );
}
