'use client';

import { useEffect, useState, useCallback } from 'react';
import { Save, RotateCcw, DollarSign, Clock, Percent, Layers } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Toggle from '@/components/ui/Toggle';
import Slider from '@/components/ui/Slider';
import { PageLoading } from '@/components/ui/Loading';
import { formatCurrency, calculateLTV, getDefaultMonthlyRevenue } from '@/lib/calculations';
import type { Assumptions } from '@/types';

export default function AssumptionsPage() {
  const [assumptions, setAssumptions] = useState<Assumptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchAssumptions = useCallback(async () => {
    try {
      const response = await fetch('/api/assumptions');
      const data = await response.json();
      if (data.success) {
        setAssumptions(data.data);
      }
    } catch (error) {
      console.error('Error fetching assumptions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssumptions();
  }, [fetchAssumptions]);

  const handleChange = (field: keyof Assumptions, value: number | boolean) => {
    if (assumptions) {
      setAssumptions({ ...assumptions, [field]: value });
      setHasChanges(true);
    }
  };

  const handleSave = async () => {
    if (!assumptions) return;
    setSaving(true);

    try {
      const response = await fetch('/api/assumptions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assumptions),
      });

      if (response.ok) {
        setHasChanges(false);
      }
    } catch (error) {
      console.error('Error saving assumptions:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (confirm('Reset all assumptions to defaults?')) {
      setLoading(true);
      await fetch('/api/assumptions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ccmFirstUnit: 61.65,
          ccmSecondUnit: 47.15,
          rpmFirstUnit: 48.50,
          rpmSecondUnit: 38.64,
          rpmSetupFee: 19.65,
          includeRpmSetup: true,
          averageRetentionMonths: 6,
          defaultConversionRate: 8.0,
          ccmOnlyPercent: 0,
          rpmOnlyPercent: 0,
          bothProgramsPercent: 100,
          planningHorizonMonths: 12,
        }),
      });
      await fetchAssumptions();
      setHasChanges(false);
    }
  };

  if (loading || !assumptions) {
    return <PageLoading />;
  }

  const monthlyRevenue = getDefaultMonthlyRevenue(assumptions);
  const ltv = calculateLTV(assumptions);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Assumptions</h1>
          <p className="text-navy-400 mt-1">Configure revenue rates, retention, and conversion defaults</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleReset} className="gap-2">
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
          <Button onClick={handleSave} loading={saving} disabled={!hasChanges} className="gap-2">
            <Save className="w-4 h-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <div className="card p-6 border-teal-500/30">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-5 h-5 text-teal-400" />
            <span className="text-sm text-navy-400">Monthly Revenue/Patient</span>
          </div>
          <p className="text-2xl font-display font-bold text-teal-400">{formatCurrency(monthlyRevenue)}</p>
        </div>
        <div className="card p-6 border-gold-500/30">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-gold-400" />
            <span className="text-sm text-navy-400">Lifetime Value (LTV)</span>
          </div>
          <p className="text-2xl font-display font-bold text-gold-400">{formatCurrency(ltv)}</p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-white">CCM Revenue</h2>
              <p className="text-sm text-navy-400">Chronic Care Management billing rates</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First 20 min ($)"
              type="number"
              step="0.01"
              value={assumptions.ccmFirstUnit.toString()}
              onChange={(e) => handleChange('ccmFirstUnit', parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Second unit ($)"
              type="number"
              step="0.01"
              value={assumptions.ccmSecondUnit.toString()}
              onChange={(e) => handleChange('ccmSecondUnit', parseFloat(e.target.value) || 0)}
            />
          </div>
          <p className="text-sm text-navy-500 mt-4">
            Total CCM: {formatCurrency(assumptions.ccmFirstUnit + assumptions.ccmSecondUnit)}/month
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-coral-500/20 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-coral-400" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-white">RPM Revenue</h2>
              <p className="text-sm text-navy-400">Remote Patient Monitoring billing rates</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input
              label="First 20 min ($)"
              type="number"
              step="0.01"
              value={assumptions.rpmFirstUnit.toString()}
              onChange={(e) => handleChange('rpmFirstUnit', parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Second unit ($)"
              type="number"
              step="0.01"
              value={assumptions.rpmSecondUnit.toString()}
              onChange={(e) => handleChange('rpmSecondUnit', parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Setup/Training Fee ($)"
              type="number"
              step="0.01"
              value={assumptions.rpmSetupFee.toString()}
              onChange={(e) => handleChange('rpmSetupFee', parseFloat(e.target.value) || 0)}
            />
            <div className="flex items-end">
              <Toggle
                label="Include RPM setup fee"
                description="One-time fee per patient"
                checked={assumptions.includeRpmSetup}
                onChange={(checked) => handleChange('includeRpmSetup', checked)}
              />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gold-500/20 flex items-center justify-center">
              <Percent className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-white">Retention and Conversion</h2>
              <p className="text-sm text-navy-400">Default rates for LTV and enrollment calculations</p>
            </div>
          </div>
          <div className="space-y-6">
            <Slider
              label="Average Retention"
              value={assumptions.averageRetentionMonths}
              min={1}
              max={12}
              step={1}
              onChange={(value) => handleChange('averageRetentionMonths', value)}
              formatValue={(v) => `${v} months`}
            />
            <Slider
              label="Default Conversion Rate"
              value={assumptions.defaultConversionRate}
              min={1}
              max={25}
              step={0.5}
              onChange={(value) => handleChange('defaultConversionRate', value)}
              formatValue={(v) => `${v}%`}
            />
            <Slider
              label="Planning Horizon"
              value={assumptions.planningHorizonMonths}
              min={1}
              max={24}
              step={1}
              onChange={(value) => handleChange('planningHorizonMonths', value)}
              formatValue={(v) => `${v} months`}
            />
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-navy-700 flex items-center justify-center">
              <Layers className="w-5 h-5 text-navy-300" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-white">Program Mix</h2>
              <p className="text-sm text-navy-400">Distribution of patients across programs (must sum to 100%)</p>
            </div>
          </div>
          <div className="space-y-6">
            <Slider
              label="CCM Only"
              value={assumptions.ccmOnlyPercent}
              min={0}
              max={100}
              step={5}
              onChange={(value) => handleChange('ccmOnlyPercent', value)}
              formatValue={(v) => `${v}%`}
            />
            <Slider
              label="RPM Only"
              value={assumptions.rpmOnlyPercent}
              min={0}
              max={100}
              step={5}
              onChange={(value) => handleChange('rpmOnlyPercent', value)}
              formatValue={(v) => `${v}%`}
            />
            <Slider
              label="Both Programs"
              value={assumptions.bothProgramsPercent}
              min={0}
              max={100}
              step={5}
              onChange={(value) => handleChange('bothProgramsPercent', value)}
              formatValue={(v) => `${v}%`}
            />
          </div>
          <div className="mt-4 p-3 rounded-lg bg-navy-800/50">
            <div className="flex justify-between text-sm">
              <span className="text-navy-400">Total</span>
              <span className={assumptions.ccmOnlyPercent + assumptions.rpmOnlyPercent + assumptions.bothProgramsPercent === 100 ? 'text-teal-400' : 'text-coral-400'}>
                {assumptions.ccmOnlyPercent + assumptions.rpmOnlyPercent + assumptions.bothProgramsPercent}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
