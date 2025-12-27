'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { Plus, Trash2, GitCompare } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Slider from '@/components/ui/Slider';
import Disclaimer from '@/components/ui/Disclaimer';
import ScenarioComparisonComponent from '@/components/scenarios/ScenarioComparison';
import { PageLoading } from '@/components/ui/Loading';
import { calculateTeamMetrics, compareScenarios, formatCurrency, formatPercent } from '@/lib/calculations';
import { cn } from '@/lib/utils';
import type { EnrollmentSpecialist, Assumptions, Scenario, TeamMetrics, ScenarioComparison } from '@/types';

export default function ScenariosPage() {
  const [specialists, setSpecialists] = useState<EnrollmentSpecialist[]>([]);
  const [assumptions, setAssumptions] = useState<Assumptions | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);

  const [newScenario, setNewScenario] = useState({
    name: '',
    description: '',
    conversionRate: 8,
    retentionMonths: 6,
  });

  const fetchData = useCallback(async () => {
    try {
      const [specialistsRes, assumptionsRes, scenariosRes] = await Promise.all([
        fetch('/api/specialists'),
        fetch('/api/assumptions'),
        fetch('/api/scenarios'),
      ]);

      const [specialistsData, assumptionsData, scenariosData] = await Promise.all([
        specialistsRes.json(),
        assumptionsRes.json(),
        scenariosRes.json(),
      ]);

      if (specialistsData.success) setSpecialists(specialistsData.data);
      if (assumptionsData.success) {
        setAssumptions(assumptionsData.data);
        setNewScenario((prev) => ({
          ...prev,
          conversionRate: assumptionsData.data.defaultConversionRate,
          retentionMonths: assumptionsData.data.averageRetentionMonths,
        }));
      }
      if (scenariosData.success) setScenarios(scenariosData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const baselineMetrics = useMemo<TeamMetrics | null>(() => {
    if (!assumptions || specialists.length === 0) return null;
    return calculateTeamMetrics(specialists, assumptions);
  }, [specialists, assumptions]);

  const scenarioMetrics = useMemo<Map<string, TeamMetrics>>(() => {
    const map = new Map<string, TeamMetrics>();
    if (!assumptions || specialists.length === 0) return map;

    scenarios.forEach((scenario) => {
      const metrics = calculateTeamMetrics(specialists, assumptions, {
        conversionRateOverride: scenario.conversionRateOverride,
        retentionMonthsOverride: scenario.retentionMonthsOverride,
      });
      map.set(scenario.id, metrics);
    });

    return map;
  }, [scenarios, specialists, assumptions]);

  const selectedComparison = useMemo<ScenarioComparison | null>(() => {
    if (!baselineMetrics || !selectedScenarioId) return null;
    const scenarioData = scenarioMetrics.get(selectedScenarioId);
    if (!scenarioData) return null;
    return compareScenarios(baselineMetrics, scenarioData);
  }, [baselineMetrics, selectedScenarioId, scenarioMetrics]);

  const handleCreateScenario = async () => {
    const response = await fetch('/api/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newScenario.name,
        description: newScenario.description,
        conversionRateOverride: newScenario.conversionRate,
        retentionMonthsOverride: newScenario.retentionMonths,
      }),
    });

    if (response.ok) {
      await fetchData();
      setIsModalOpen(false);
      setNewScenario({
        name: '',
        description: '',
        conversionRate: assumptions?.defaultConversionRate || 8,
        retentionMonths: assumptions?.averageRetentionMonths || 6,
      });
    }
  };

  const handleDeleteScenario = async (id: string) => {
    if (confirm('Delete this scenario?')) {
      await fetch(`/api/scenarios/${id}`, { method: 'DELETE' });
      if (selectedScenarioId === id) setSelectedScenarioId(null);
      await fetchData();
    }
  };

  if (loading) return <PageLoading />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Scenario Planner</h1>
          <p className="text-navy-400 mt-1">Compare baseline vs. projected scenarios</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Scenario
        </Button>
      </div>

      <div className="mb-8">
        <Disclaimer />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-lg font-display font-semibold text-white mb-4">Scenarios</h2>

          <div
            className={cn(
              'card p-4 cursor-pointer transition-all',
              selectedScenarioId === null ? 'border-teal-500/50 bg-teal-500/10' : 'hover:border-navy-500'
            )}
            onClick={() => setSelectedScenarioId(null)}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-teal">Baseline</span>
                </div>
                <h3 className="font-medium text-white mt-2">Current Settings</h3>
                <p className="text-sm text-navy-400 mt-1">
                  {assumptions?.defaultConversionRate}% conversion, {assumptions?.averageRetentionMonths}mo retention
                </p>
              </div>
            </div>
            {baselineMetrics && (
              <div className="mt-4 pt-4 border-t border-navy-700/50 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-navy-400">LTV Revenue</span>
                  <p className="font-mono text-teal-400">{formatCurrency(baselineMetrics.totalLtvRevenue, 0)}</p>
                </div>
                <div>
                  <span className="text-navy-400">ROI</span>
                  <p className="font-mono text-teal-400">{formatPercent(baselineMetrics.averageRoi)}</p>
                </div>
              </div>
            )}
          </div>

          {scenarios.filter((s) => !s.isBaseline).map((scenario) => {
            const metrics = scenarioMetrics.get(scenario.id);
            return (
              <div
                key={scenario.id}
                className={cn(
                  'card p-4 cursor-pointer transition-all',
                  selectedScenarioId === scenario.id ? 'border-gold-500/50 bg-gold-500/10' : 'hover:border-navy-500'
                )}
                onClick={() => setSelectedScenarioId(scenario.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-white">{scenario.name}</h3>
                    {scenario.description && <p className="text-sm text-navy-400 mt-1">{scenario.description}</p>}
                    <p className="text-xs text-navy-500 mt-2">
                      {scenario.conversionRateOverride ?? assumptions?.defaultConversionRate}% conversion,{' '}
                      {scenario.retentionMonthsOverride ?? assumptions?.averageRetentionMonths}mo retention
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteScenario(scenario.id);
                    }}
                    className="p-1.5 rounded-lg text-navy-400 hover:text-coral-400 hover:bg-navy-800/50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {metrics && (
                  <div className="mt-4 pt-4 border-t border-navy-700/50 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-navy-400">LTV Revenue</span>
                      <p className="font-mono text-gold-400">{formatCurrency(metrics.totalLtvRevenue, 0)}</p>
                    </div>
                    <div>
                      <span className="text-navy-400">ROI</span>
                      <p className="font-mono text-gold-400">{formatPercent(metrics.averageRoi)}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {scenarios.filter((s) => !s.isBaseline).length === 0 && (
            <div className="card p-6 border-dashed border-2 border-navy-600 text-center">
              <GitCompare className="w-8 h-8 text-navy-500 mx-auto mb-2" />
              <p className="text-navy-400 text-sm">Create a scenario to compare different assumptions</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          {selectedScenarioId && selectedComparison ? (
            <div className="card p-6">
              <h2 className="text-lg font-display font-semibold text-white mb-6">Scenario Comparison</h2>
              <ScenarioComparisonComponent
                comparison={selectedComparison}
                baselineName="Current Baseline"
                scenarioName={scenarios.find((s) => s.id === selectedScenarioId)?.name || 'Scenario'}
              />
            </div>
          ) : (
            <div className="card p-12 text-center">
              <GitCompare className="w-12 h-12 text-navy-500 mx-auto mb-4" />
              <h3 className="text-lg font-display font-semibold text-white mb-2">Select a Scenario</h3>
              <p className="text-navy-400 max-w-sm mx-auto">
                Choose a scenario from the list to compare against baseline metrics
              </p>
            </div>
          )}

          {assumptions && (
            <div className="card p-6 mt-6">
              <h2 className="text-lg font-display font-semibold text-white mb-6">Quick What-If Calculator</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Slider
                  label="Conversion Rate"
                  value={newScenario.conversionRate}
                  min={1}
                  max={25}
                  step={0.5}
                  onChange={(value) => setNewScenario({ ...newScenario, conversionRate: value })}
                  formatValue={(v) => `${v}%`}
                />
                <Slider
                  label="Retention"
                  value={newScenario.retentionMonths}
                  min={1}
                  max={12}
                  step={1}
                  onChange={(value) => setNewScenario({ ...newScenario, retentionMonths: value })}
                  formatValue={(v) => `${v} months`}
                />
              </div>

              {baselineMetrics && (
                <div className="mt-6 p-4 rounded-xl bg-navy-800/50">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-navy-400">Projected Enrollments</span>
                      <p className="font-mono text-white mt-1">
                        {Math.round(
                          specialists
                            .filter((s) => s.isActive)
                            .reduce((sum, s) => {
                              const rate = s.conversionRate ?? newScenario.conversionRate;
                              return sum + s.contactsPerMonth * (rate / 100);
                            }, 0)
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-navy-400">Projected LTV</span>
                      <p className="font-mono text-white mt-1">
                        {formatCurrency(
                          calculateTeamMetrics(specialists, assumptions, {
                            conversionRateOverride: newScenario.conversionRate,
                            retentionMonthsOverride: newScenario.retentionMonths,
                          }).totalLtvRevenue,
                          0
                        )}
                      </p>
                    </div>
                    <div>
                      <span className="text-navy-400">vs Baseline</span>
                      <p
                        className={cn(
                          'font-mono mt-1',
                          calculateTeamMetrics(specialists, assumptions, {
                            conversionRateOverride: newScenario.conversionRate,
                            retentionMonthsOverride: newScenario.retentionMonths,
                          }).totalLtvRevenue > baselineMetrics.totalLtvRevenue
                            ? 'text-teal-400'
                            : 'text-coral-400'
                        )}
                      >
                        {formatCurrency(
                          calculateTeamMetrics(specialists, assumptions, {
                            conversionRateOverride: newScenario.conversionRate,
                            retentionMonthsOverride: newScenario.retentionMonths,
                          }).totalLtvRevenue - baselineMetrics.totalLtvRevenue,
                          0
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Scenario" size="md">
        <div className="space-y-6">
          <Input
            label="Scenario Name"
            value={newScenario.name}
            onChange={(e) => setNewScenario({ ...newScenario, name: e.target.value })}
            placeholder="e.g., Improved Training"
          />
          <Input
            label="Description (optional)"
            value={newScenario.description}
            onChange={(e) => setNewScenario({ ...newScenario, description: e.target.value })}
            placeholder="What does this scenario model?"
          />
          <Slider
            label="Conversion Rate"
            value={newScenario.conversionRate}
            min={1}
            max={25}
            step={0.5}
            onChange={(value) => setNewScenario({ ...newScenario, conversionRate: value })}
            formatValue={(v) => `${v}%`}
          />
          <Slider
            label="Retention"
            value={newScenario.retentionMonths}
            min={1}
            max={12}
            step={1}
            onChange={(value) => setNewScenario({ ...newScenario, retentionMonths: value })}
            formatValue={(v) => `${v} months`}
          />
          <div className="flex gap-3 pt-4 border-t border-navy-700/50">
            <Button onClick={handleCreateScenario} disabled={!newScenario.name} className="flex-1">
              Create Scenario
            </Button>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
