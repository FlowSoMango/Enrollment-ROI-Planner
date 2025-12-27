/**
 * Enrollment ROI Calculation Engine
 * 
 * This module contains all business logic for calculating:
 * - Monthly revenue per patient
 * - Lifetime Value (LTV)
 * - Specialist costs
 * - ROI metrics
 * - Breakeven analysis
 * - Payback periods
 * 
 * All calculations are isolated from the UI for testability and reusability.
 */

import type {
  Assumptions,
  EnrollmentSpecialist,
  MonthlyRevenueBreakdown,
  SpecialistCost,
  SpecialistMetrics,
  TeamMetrics,
  CalculationInput,
  ScenarioComparison,
} from '@/types';

// =============================================================================
// REVENUE CALCULATIONS
// =============================================================================

/**
 * Calculate monthly revenue per patient based on program mix
 */
export function calculateMonthlyRevenuePerPatient(assumptions: Assumptions): MonthlyRevenueBreakdown {
  const { 
    ccmFirstUnit, 
    ccmSecondUnit, 
    rpmFirstUnit, 
    rpmSecondUnit,
    ccmOnlyPercent,
    rpmOnlyPercent,
    bothProgramsPercent,
  } = assumptions;

  // CCM monthly total
  const ccmMonthly = ccmFirstUnit + ccmSecondUnit;
  
  // RPM monthly total
  const rpmMonthly = rpmFirstUnit + rpmSecondUnit;
  
  // Both programs monthly total
  const bothMonthly = ccmMonthly + rpmMonthly;

  // Weighted average based on program mix
  const ccmWeight = ccmOnlyPercent / 100;
  const rpmWeight = rpmOnlyPercent / 100;
  const bothWeight = bothProgramsPercent / 100;

  const weightedCcmRevenue = (ccmMonthly * ccmWeight) + (ccmMonthly * bothWeight);
  const weightedRpmRevenue = (rpmMonthly * rpmWeight) + (rpmMonthly * bothWeight);
  
  return {
    ccmRevenue: weightedCcmRevenue,
    rpmRevenue: weightedRpmRevenue,
    totalMonthlyRevenue: weightedCcmRevenue + weightedRpmRevenue,
  };
}

/**
 * Calculate total monthly revenue (CCM + RPM combined)
 * Based on the provided rate card: $195.94/month for both programs
 */
export function getDefaultMonthlyRevenue(assumptions: Assumptions): number {
  return calculateMonthlyRevenuePerPatient(assumptions).totalMonthlyRevenue;
}

/**
 * Calculate one-time setup fees per patient
 */
export function calculateOneTimeFees(assumptions: Assumptions): number {
  if (!assumptions.includeRpmSetup) {
    return 0;
  }
  
  // Only apply to patients with RPM
  const rpmPercent = (assumptions.rpmOnlyPercent + assumptions.bothProgramsPercent) / 100;
  return assumptions.rpmSetupFee * rpmPercent;
}

/**
 * Calculate Lifetime Value (LTV) per patient
 * LTV = (monthly_revenue × retention_months) + optional_one_time_fees
 */
export function calculateLTV(
  assumptions: Assumptions, 
  retentionMonthsOverride?: number | null
): number {
  const monthlyRevenue = getDefaultMonthlyRevenue(assumptions);
  const retentionMonths = retentionMonthsOverride ?? assumptions.averageRetentionMonths;
  const oneTimeFees = calculateOneTimeFees(assumptions);
  
  return (monthlyRevenue * retentionMonths) + oneTimeFees;
}

// =============================================================================
// ENROLLMENT CALCULATIONS
// =============================================================================

/**
 * Calculate enrollments from contacts and conversion rate
 */
export function calculateEnrollmentsFromContacts(
  contacts: number,
  conversionRatePercent: number
): number {
  return Math.round(contacts * (conversionRatePercent / 100));
}

/**
 * Get effective enrollments for a specialist
 * Uses direct enrollments if set, otherwise derives from contacts
 */
export function getEffectiveEnrollments(
  specialist: EnrollmentSpecialist,
  assumptions: Assumptions,
  overrides?: {
    contactsOverride?: number | null;
    enrollmentsOverride?: number | null;
    conversionRateOverride?: number | null;
  }
): number {
  // Check for direct enrollment override
  if (overrides?.enrollmentsOverride != null) {
    return overrides.enrollmentsOverride;
  }
  
  // Check for specialist's direct enrollment setting
  if (specialist.enrollmentsPerMonth != null) {
    return specialist.enrollmentsPerMonth;
  }
  
  // Derive from contacts
  const contacts = overrides?.contactsOverride ?? specialist.contactsPerMonth;
  const conversionRate = overrides?.conversionRateOverride 
    ?? specialist.conversionRate 
    ?? assumptions.defaultConversionRate;
  
  return calculateEnrollmentsFromContacts(contacts, conversionRate);
}

// =============================================================================
// COST CALCULATIONS
// =============================================================================

/**
 * Calculate weekly hours to monthly hours
 */
export function weeklyToMonthlyHours(weeklyHours: number): number {
  // Average weeks per month = 52/12 ≈ 4.33
  return weeklyHours * (52 / 12);
}

/**
 * Calculate specialist monthly cost including overhead
 */
export function calculateSpecialistCost(specialist: EnrollmentSpecialist): SpecialistCost {
  let baseCost: number;
  
  if (specialist.payType === 'hourly' && specialist.hourlyRate != null) {
    const monthlyHours = weeklyToMonthlyHours(specialist.hoursWorkedPerWeek);
    baseCost = specialist.hourlyRate * monthlyHours;
  } else if (specialist.payType === 'salary' && specialist.monthlySalary != null) {
    baseCost = specialist.monthlySalary;
  } else {
    baseCost = 0;
  }
  
  const overheadCost = baseCost * (specialist.overheadPercent / 100);
  
  return {
    baseCost,
    overheadCost,
    totalMonthlyCost: baseCost + overheadCost,
  };
}

// =============================================================================
// ROI CALCULATIONS
// =============================================================================

/**
 * Calculate ROI percentage
 * ROI = ((revenue - cost) / cost) × 100
 */
export function calculateROI(revenue: number, cost: number): number {
  if (cost === 0) {
    return revenue > 0 ? Infinity : 0;
  }
  return ((revenue - cost) / cost) * 100;
}

/**
 * Calculate gross profit
 */
export function calculateGrossProfit(revenue: number, cost: number): number {
  return revenue - cost;
}

/**
 * Calculate breakeven enrollments needed
 * Breakeven = monthly_cost / monthly_revenue_per_patient
 */
export function calculateBreakevenEnrollments(
  monthlyCost: number,
  monthlyRevenuePerPatient: number
): number {
  if (monthlyRevenuePerPatient === 0) {
    return Infinity;
  }
  return Math.ceil(monthlyCost / monthlyRevenuePerPatient);
}

/**
 * Calculate payback period in months
 * Payback = total_cost / (enrollments × monthly_revenue_per_patient)
 */
export function calculatePaybackPeriod(
  totalCost: number,
  enrollments: number,
  monthlyRevenuePerPatient: number
): number {
  const monthlyRevenueGenerated = enrollments * monthlyRevenuePerPatient;
  
  if (monthlyRevenueGenerated === 0) {
    return Infinity;
  }
  
  return totalCost / monthlyRevenueGenerated;
}

// =============================================================================
// SPECIALIST METRICS
// =============================================================================

/**
 * Calculate all metrics for a single specialist
 */
export function calculateSpecialistMetrics(input: CalculationInput): SpecialistMetrics {
  const { specialist, assumptions, conversionRateOverride, retentionMonthsOverride, contactsOverride, enrollmentsOverride } = input;
  
  // Get effective enrollments
  const enrollments = getEffectiveEnrollments(specialist, assumptions, {
    contactsOverride,
    enrollmentsOverride,
    conversionRateOverride,
  });
  
  // Calculate revenue
  const monthlyRevenuePerPatient = getDefaultMonthlyRevenue(assumptions);
  const monthlyRevenue = enrollments * monthlyRevenuePerPatient;
  
  // Calculate LTV revenue
  const ltvPerPatient = calculateLTV(assumptions, retentionMonthsOverride);
  const ltvRevenue = enrollments * ltvPerPatient;
  
  // Calculate costs
  const costBreakdown = calculateSpecialistCost(specialist);
  const monthlyCost = costBreakdown.totalMonthlyCost;
  const horizonMonths = assumptions.planningHorizonMonths;
  const totalCostOverHorizon = monthlyCost * horizonMonths;
  
  // Calculate profit metrics
  const grossProfit = ltvRevenue - totalCostOverHorizon;
  const roi = calculateROI(ltvRevenue, totalCostOverHorizon);
  
  // Calculate breakeven
  const breakevenEnrollments = calculateBreakevenEnrollments(monthlyCost, monthlyRevenuePerPatient);
  
  // Calculate payback
  const paybackPeriodMonths = calculatePaybackPeriod(monthlyCost, enrollments, monthlyRevenuePerPatient);
  
  return {
    specialistId: specialist.id,
    specialistName: specialist.name,
    enrollments,
    monthlyRevenue,
    ltvRevenue,
    monthlyCost,
    totalCostOverHorizon,
    grossProfit,
    roi,
    breakevenEnrollments,
    paybackPeriodMonths,
  };
}

// =============================================================================
// TEAM METRICS
// =============================================================================

/**
 * Calculate aggregate metrics for the entire team
 */
export function calculateTeamMetrics(
  specialists: EnrollmentSpecialist[],
  assumptions: Assumptions,
  overrides?: {
    conversionRateOverride?: number | null;
    retentionMonthsOverride?: number | null;
  }
): TeamMetrics {
  const activeSpecialists = specialists.filter(s => s.isActive);
  
  const specialistMetrics = activeSpecialists.map(specialist => 
    calculateSpecialistMetrics({
      specialist,
      assumptions,
      conversionRateOverride: overrides?.conversionRateOverride,
      retentionMonthsOverride: overrides?.retentionMonthsOverride,
    })
  );
  
  // Aggregate totals
  const totalEnrollments = specialistMetrics.reduce((sum, m) => sum + m.enrollments, 0);
  const totalMonthlyRevenue = specialistMetrics.reduce((sum, m) => sum + m.monthlyRevenue, 0);
  const totalLtvRevenue = specialistMetrics.reduce((sum, m) => sum + m.ltvRevenue, 0);
  const totalMonthlyCost = specialistMetrics.reduce((sum, m) => sum + m.monthlyCost, 0);
  const totalCostOverHorizon = specialistMetrics.reduce((sum, m) => sum + m.totalCostOverHorizon, 0);
  const totalGrossProfit = totalLtvRevenue - totalCostOverHorizon;
  
  // Calculate team-level metrics
  const averageRoi = calculateROI(totalLtvRevenue, totalCostOverHorizon);
  
  const monthlyRevenuePerPatient = getDefaultMonthlyRevenue(assumptions);
  const teamBreakevenEnrollments = calculateBreakevenEnrollments(totalMonthlyCost, monthlyRevenuePerPatient);
  
  // Average payback period (weighted by enrollments)
  const totalWeightedPayback = specialistMetrics.reduce(
    (sum, m) => sum + (m.paybackPeriodMonths * m.enrollments), 
    0
  );
  const averagePaybackPeriod = totalEnrollments > 0 
    ? totalWeightedPayback / totalEnrollments 
    : 0;
  
  return {
    totalEnrollments,
    totalMonthlyRevenue,
    totalLtvRevenue,
    totalMonthlyCost,
    totalCostOverHorizon,
    totalGrossProfit,
    averageRoi,
    teamBreakevenEnrollments,
    averagePaybackPeriod,
    specialistMetrics,
  };
}

// =============================================================================
// SCENARIO COMPARISON
// =============================================================================

/**
 * Compare baseline metrics with scenario metrics
 */
export function compareScenarios(
  baseline: TeamMetrics,
  scenario: TeamMetrics
): ScenarioComparison {
  const calcDeltaPercent = (base: number, comparison: number): number => {
    if (base === 0) return comparison > 0 ? 100 : 0;
    return ((comparison - base) / base) * 100;
  };
  
  return {
    baseline,
    scenario,
    differences: {
      enrollmentsDelta: scenario.totalEnrollments - baseline.totalEnrollments,
      enrollmentsDeltaPercent: calcDeltaPercent(baseline.totalEnrollments, scenario.totalEnrollments),
      monthlyRevenueDelta: scenario.totalMonthlyRevenue - baseline.totalMonthlyRevenue,
      monthlyRevenueDeltaPercent: calcDeltaPercent(baseline.totalMonthlyRevenue, scenario.totalMonthlyRevenue),
      ltvRevenueDelta: scenario.totalLtvRevenue - baseline.totalLtvRevenue,
      ltvRevenueDeltaPercent: calcDeltaPercent(baseline.totalLtvRevenue, scenario.totalLtvRevenue),
      grossProfitDelta: scenario.totalGrossProfit - baseline.totalGrossProfit,
      grossProfitDeltaPercent: calcDeltaPercent(baseline.totalGrossProfit, scenario.totalGrossProfit),
      roiDelta: scenario.averageRoi - baseline.averageRoi,
    },
  };
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

/**
 * Format percentage for display
 */
export function formatPercent(value: number, decimals: number = 1): string {
  if (!isFinite(value)) {
    return value > 0 ? '∞%' : '0%';
  }
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format number with commas
 */
export function formatNumber(value: number, decimals: number = 0): string {
  if (!isFinite(value)) {
    return value > 0 ? '∞' : '0';
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Clamp a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
