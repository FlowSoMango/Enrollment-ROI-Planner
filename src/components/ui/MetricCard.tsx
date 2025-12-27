'use client';

import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'teal' | 'coral' | 'gold';
  className?: string;
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}: MetricCardProps) {
  const variantStyles = {
    default: 'border-navy-700/50',
    teal: 'border-teal-500/30 shadow-glow-teal',
    coral: 'border-coral-500/30 shadow-glow-coral',
    gold: 'border-gold-500/30',
  };

  const iconColors = {
    default: 'text-navy-400',
    teal: 'text-teal-400',
    coral: 'text-coral-400',
    gold: 'text-gold-400',
  };

  const TrendIcon = trend 
    ? trend.value > 0 
      ? TrendingUp 
      : trend.value < 0 
        ? TrendingDown 
        : Minus
    : null;

  const trendColor = trend
    ? trend.value > 0
      ? 'text-teal-400'
      : trend.value < 0
        ? 'text-coral-400'
        : 'text-navy-400'
    : '';

  return (
    <div
      className={cn(
        'metric-card animate-fade-in',
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-navy-400">{label}</p>
          <p className={cn(
            'metric-value mt-1',
            variant === 'teal' && 'text-teal-400',
            variant === 'coral' && 'text-coral-400',
            variant === 'gold' && 'text-gold-400',
          )}>
            {value}
          </p>
          {trend && TrendIcon && (
            <div className={cn('flex items-center gap-1 mt-2 text-sm', trendColor)}>
              <TrendIcon className="w-4 h-4" />
              <span>
                {trend.value > 0 ? '+' : ''}{trend.value.toFixed(1)}% {trend.label}
              </span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn(
            'p-3 rounded-xl bg-navy-800/50',
            iconColors[variant]
          )}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}
