import React from 'react';
import { cn } from '../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'neutral',
  size = 'md',
  className,
}: BadgeProps) {
  const variantStyles = {
    primary: 'bg-cobalt-soft text-cobalt border border-cobalt/20',
    success: 'bg-sage-soft text-sage border border-sage/20',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border border-rose-200',
    neutral: 'bg-paper text-ink-muted border border-rule',
  }[variant];

  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5 rounded-md font-medium',
    md: 'text-xs px-2.5 py-1 rounded-md font-semibold',
  }[size];

  return (
    <span className={cn('inline-flex items-center gap-1.5', variantStyles, sizeStyles, className)}>
      {children}
    </span>
  );
}
