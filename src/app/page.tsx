'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Users,
  DollarSign,
  TrendingUp,
  Target,
  Download,
  Plus,
  RefreshCw,
} from 'lucide-react';
import MetricCard from '@/components/ui/MetricCard';
import Button from '@/components/ui/Button';
import Disclaimer from '@/components/ui/Disclaimer';
import SpecialistTable from '@/components/dashboard/SpecialistTable';
import { PageLoading } from '@/components/ui/Loading';
import {
  calculateTeamMetrics,
  formatCurrency,
  formatPercent,
  formatNumber,
} from '@/lib/calculations';
import type { EnrollmentSpecialist, Assumptions, TeamMetrics } from '@/types';

export default function Dashboard() {
  const [specialists, setSpecialists] = useState<EnrollmentSpecialist[]>([]);
  const [assumptions, setAssumptions] = useState<Assumptions | null>(null);
  const [metrics, setMetrics] = useState<TeamMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [specialistsRes, assumptionsRes] = await Promise.all([
        fetch('/api/specialists'),
        fetch('/api/assumptions'),
      ]);

      const specialistsData = await specialistsRes.json();
      const assumptionsData = await assumptionsRes.json();

      if (specialistsData.success && assumptionsData.success) {
        setSpecialists(specialistsData.data);
        setAssumptions(assumptionsData.data);

        // Calculate metrics
        const teamMetrics = calculateTeamMetrics(
          specialistsData.data,
          assumptionsData.data
        );
        setMetrics(teamMetrics);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await fetch('/api/export');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `enrollment-roi-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting:', error);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return <PageLoading />;
  }

  const activeSpecialists = specialists.filter((s) => s.isActive);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">
            ROI Dashboard
          </h1>
          <p className="text-navy-400 mt-1">
            Model your enrollment team&apos;s performance and revenue impact
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => fetchData()}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
          <Button
            variant="secondary"
            onClick={handleExport}
            loading={exporting}
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Link href="/specialists">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Specialist
            </Button>
          </Link>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mb-8">
        <Disclaimer />
      </div>

      {/* Summary Cards */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            label="Total Enrollments"
            value={formatNumber(metrics.totalEnrollments)}
            icon={Users}
            variant="teal"
          />
          <MetricCard
            label="Monthly Revenue"
            value={formatCurrency(metrics.totalMonthlyRevenue, 0)}
            icon={DollarSign}
          />
          <MetricCard
            label="LTV Revenue"
            value={formatCurrency(metrics.totalLtvRevenue, 0)}
            icon={TrendingUp}
            variant="gold"
          />
          <MetricCard
            label="Team ROI"
            value={formatPercent(metrics.averageRoi)}
            icon={Target}
            variant={metrics.averageRoi >= 0 ? 'teal' : 'coral'}
          />
        </div>
      )}

      {/* Additional Metrics */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-navy-400">Total Monthly Cost</span>
              <span className="text-lg font-mono text-navy-200">
                {formatCurrency(metrics.totalMonthlyCost, 0)}
              </span>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-navy-400">Gross Profit</span>
              <span
                className={`text-lg font-mono ${
                  metrics.totalGrossProfit >= 0 ? 'text-teal-400' : 'text-coral-400'
                }`}
              >
                {formatCurrency(metrics.totalGrossProfit, 0)}
              </span>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-navy-400">Team Breakeven</span>
              <span className="text-lg font-mono text-navy-200">
                {formatNumber(metrics.teamBreakevenEnrollments)} enrollments
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Assumptions Summary */}
      {assumptions && (
        <div className="card p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-display font-semibold text-white">
              Current Assumptions
            </h2>
            <Link href="/assumptions">
              <Button variant="ghost" size="sm">
                Edit
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-navy-400">Monthly Revenue/Patient</span>
              <p className="font-mono text-navy-200 mt-1">
                {formatCurrency(
                  assumptions.ccmFirstUnit +
                    assumptions.ccmSecondUnit +
                    assumptions.rpmFirstUnit +
                    assumptions.rpmSecondUnit
                )}
              </p>
            </div>
            <div>
              <span className="text-navy-400">Avg Retention</span>
              <p className="font-mono text-navy-200 mt-1">
                {assumptions.averageRetentionMonths} months
              </p>
            </div>
            <div>
              <span className="text-navy-400">Default Conversion</span>
              <p className="font-mono text-navy-200 mt-1">
                {assumptions.defaultConversionRate}%
              </p>
            </div>
            <div>
              <span className="text-navy-400">Planning Horizon</span>
              <p className="font-mono text-navy-200 mt-1">
                {assumptions.planningHorizonMonths} months
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Specialist Table */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-display font-semibold text-white">
              Enrollment Specialists
            </h2>
            <p className="text-sm text-navy-400 mt-1">
              {activeSpecialists.length} active specialist
              {activeSpecialists.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/scenarios">
            <Button variant="secondary" size="sm" className="gap-2">
              <TrendingUp className="w-4 h-4" />
              Compare Scenarios
            </Button>
          </Link>
        </div>

        {metrics && (
          <SpecialistTable
            metrics={metrics.specialistMetrics}
            onEdit={(id) => (window.location.href = `/specialists?edit=${id}`)}
            onDelete={async (id) => {
              if (confirm('Are you sure you want to delete this specialist?')) {
                await fetch(`/api/specialists/${id}`, { method: 'DELETE' });
                fetchData();
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
