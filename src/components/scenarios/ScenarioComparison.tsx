'use client';

import { ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/calculations';
import type { ScenarioComparison as ScenarioComparisonType } from '@/types';

interface ScenarioComparisonProps {
  comparison: ScenarioComparisonType;
  baselineName: string;
  scenarioName: string;
}

export default function ScenarioComparison({
  comparison,
  baselineName,
  scenarioName,
}: ScenarioComparisonProps) {
  const { baseline, scenario, differences } = comparison;

  const metrics = [
    {
      label: 'Total Enrollments',
      baseline: formatNumber(baseline.totalEnrollments),
      scenario: formatNumber(scenario.totalEnrollments),
      delta: differences.enrollmentsDelta,
      deltaPercent: differences.enrollmentsDeltaPercent,
      format: (v: number) => formatNumber(v),
    },
    {
      label: 'Monthly Revenue',
      baseline: formatCurrency(baseline.totalMonthlyRevenue, 0),
      scenario: formatCurrency(scenario.totalMonthlyRevenue, 0),
      delta: differences.monthlyRevenueDelta,
      deltaPercent: differences.monthlyRevenueDeltaPercent,
      format: (v: number) => formatCurrency(v, 0),
    },
    {
      label: 'LTV Revenue',
      baseline: formatCurrency(baseline.totalLtvRevenue, 0),
      scenario: formatCurrency(scenario.totalLtvRevenue, 0),
      delta: differences.ltvRevenueDelta,
      deltaPercent: differences.ltvRevenueDeltaPercent,
      format: (v: number) => formatCurrency(v, 0),
    },
    {
      label: 'Gross Profit',
      baseline: formatCurrency(baseline.totalGrossProfit, 0),
      scenario: formatCurrency(scenario.totalGrossProfit, 0),
      delta: differences.grossProfitDelta,
      deltaPercent: differences.grossProfitDeltaPercent,
      format: (v: number) => formatCurrency(v, 0),
    },
    {
      label: 'ROI',
      baseline: formatPercent(baseline.averageRoi),
      scenario: formatPercent(scenario.averageRoi),
      delta: differences.roiDelta,
      deltaPercent: null,
      format: (v: number) => formatPercent(v),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div>
          <span className="text-sm text-navy-400">Baseline</span>
          <p className="font-medium text-white">{baselineName}</p>
        </div>
        <div className="flex items-center justify-center">
          <ArrowRight className="w-5 h-5 text-navy-500" />
        </div>
        <div>
          <span className="text-sm text-navy-400">Scenario</span>
          <p className="font-medium text-teal-400">{scenarioName}</p>
        </div>
      </div>

      {/* Metrics Comparison */}
      <div className="space-y-4">
        {metrics.map((metric) => {
          const isPositive = metric.delta > 0;
          const isNeutral = metric.delta === 0;
          const TrendIcon = isPositive ? TrendingUp : isNeutral ? Minus : TrendingDown;
          const trendColor = isPositive ? 'text-teal-400' : isNeutral ? 'text-navy-400' : 'text-coral-400';

          return (
            <div
              key={metric.label}
              className="card p-4"
            >
              <div className="text-sm text-navy-400 mb-3">{metric.label}</div>
              <div className="grid grid-cols-3 gap-4 items-center">
                <div className="text-right">
                  <span className="text-lg font-mono text-navy-200">
                    {metric.baseline}
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <div className={cn('flex items-center gap-1', trendColor)}>
                    <TrendIcon className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      {isPositive ? '+' : ''}{metric.format(metric.delta)}
                    </span>
                  </div>
                  {metric.deltaPercent !== null && (
                    <span className={cn('text-xs', trendColor)}>
                      ({isPositive ? '+' : ''}{metric.deltaPercent.toFixed(1)}%)
                    </span>
                  )}
                </div>
                <div className="text-left">
                  <span className={cn(
                    'text-lg font-mono font-medium',
                    isPositive ? 'text-teal-400' : isNeutral ? 'text-navy-200' : 'text-coral-400'
                  )}>
                    {metric.scenario}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className={cn(
        'p-4 rounded-xl border',
        differences.grossProfitDelta > 0
          ? 'bg-teal-500/10 border-teal-500/30'
          : differences.grossProfitDelta < 0
            ? 'bg-coral-500/10 border-coral-500/30'
            : 'bg-navy-800/50 border-navy-700/50'
      )}>
        <div className="text-center">
          <p className="text-sm text-navy-300 mb-1">Net Impact</p>
          <p className={cn(
            'text-2xl font-display font-bold',
            differences.grossProfitDelta > 0
              ? 'text-teal-400'
              : differences.grossProfitDelta < 0
                ? 'text-coral-400'
                : 'text-navy-200'
          )}>
            {differences.grossProfitDelta > 0 ? '+' : ''}{formatCurrency(differences.grossProfitDelta, 0)}
          </p>
          <p className="text-sm text-navy-400 mt-1">
            {differences.grossProfitDelta > 0
              ? 'additional profit'
              : differences.grossProfitDelta < 0
                ? 'reduced profit'
                : 'no change'}
          </p>
        </div>
      </div>
    </div>
  );
}
