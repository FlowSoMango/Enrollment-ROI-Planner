/**
 * Unit tests for Enrollment ROI Calculation Engine
 */

import {
  calculateMonthlyRevenuePerPatient,
  getDefaultMonthlyRevenue,
  calculateOneTimeFees,
  calculateLTV,
  calculateEnrollmentsFromContacts,
  getEffectiveEnrollments,
  weeklyToMonthlyHours,
  calculateSpecialistCost,
  calculateROI,
  calculateGrossProfit,
  calculateBreakevenEnrollments,
  calculatePaybackPeriod,
  calculateSpecialistMetrics,
  calculateTeamMetrics,
  compareScenarios,
  formatCurrency,
  formatPercent,
  formatNumber,
  clamp,
} from '@/lib/calculations';

import type { Assumptions, EnrollmentSpecialist } from '@/types';

// =============================================================================
// TEST FIXTURES
// =============================================================================

const defaultAssumptions: Assumptions = {
  id: 'default',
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
  createdAt: new Date(),
  updatedAt: new Date(),
};

const createSpecialist = (overrides: Partial<EnrollmentSpecialist> = {}): EnrollmentSpecialist => ({
  id: 'test-specialist',
  name: 'Test Specialist',
  payType: 'hourly',
  hourlyRate: 20,
  monthlySalary: null,
  hoursWorkedPerWeek: 40,
  overheadPercent: 15,
  contactsPerMonth: 400,
  enrollmentsPerMonth: null,
  conversionRate: null,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

// =============================================================================
// REVENUE CALCULATION TESTS
// =============================================================================

describe('Revenue Calculations', () => {
  describe('calculateMonthlyRevenuePerPatient', () => {
    it('should calculate correct revenue for both programs at 100%', () => {
      const result = calculateMonthlyRevenuePerPatient(defaultAssumptions);
      
      // CCM: 61.65 + 47.15 = 108.80
      // RPM: 48.50 + 38.64 = 87.14
      // Both: 108.80 + 87.14 = 195.94
      expect(result.ccmRevenue).toBeCloseTo(108.80, 2);
      expect(result.rpmRevenue).toBeCloseTo(87.14, 2);
      expect(result.totalMonthlyRevenue).toBeCloseTo(195.94, 2);
    });

    it('should calculate correct revenue for CCM only at 100%', () => {
      const ccmOnly: Assumptions = {
        ...defaultAssumptions,
        ccmOnlyPercent: 100,
        rpmOnlyPercent: 0,
        bothProgramsPercent: 0,
      };
      
      const result = calculateMonthlyRevenuePerPatient(ccmOnly);
      
      expect(result.ccmRevenue).toBeCloseTo(108.80, 2);
      expect(result.rpmRevenue).toBeCloseTo(0, 2);
      expect(result.totalMonthlyRevenue).toBeCloseTo(108.80, 2);
    });

    it('should calculate correct revenue for RPM only at 100%', () => {
      const rpmOnly: Assumptions = {
        ...defaultAssumptions,
        ccmOnlyPercent: 0,
        rpmOnlyPercent: 100,
        bothProgramsPercent: 0,
      };
      
      const result = calculateMonthlyRevenuePerPatient(rpmOnly);
      
      expect(result.ccmRevenue).toBeCloseTo(0, 2);
      expect(result.rpmRevenue).toBeCloseTo(87.14, 2);
      expect(result.totalMonthlyRevenue).toBeCloseTo(87.14, 2);
    });

    it('should calculate correct revenue for mixed program distribution', () => {
      const mixed: Assumptions = {
        ...defaultAssumptions,
        ccmOnlyPercent: 30,
        rpmOnlyPercent: 20,
        bothProgramsPercent: 50,
      };
      
      const result = calculateMonthlyRevenuePerPatient(mixed);
      
      // CCM: 108.80 * 0.30 + 108.80 * 0.50 = 32.64 + 54.40 = 87.04
      // RPM: 87.14 * 0.20 + 87.14 * 0.50 = 17.428 + 43.57 = 60.998
      expect(result.ccmRevenue).toBeCloseTo(87.04, 2);
      expect(result.rpmRevenue).toBeCloseTo(60.998, 2);
    });
  });

  describe('getDefaultMonthlyRevenue', () => {
    it('should return $195.94 for default assumptions', () => {
      const result = getDefaultMonthlyRevenue(defaultAssumptions);
      expect(result).toBeCloseTo(195.94, 2);
    });
  });

  describe('calculateOneTimeFees', () => {
    it('should return RPM setup fee when enabled and 100% RPM/both', () => {
      const result = calculateOneTimeFees(defaultAssumptions);
      // 100% have RPM (bothProgramsPercent = 100)
      expect(result).toBeCloseTo(19.65, 2);
    });

    it('should return 0 when RPM setup is disabled', () => {
      const noSetup: Assumptions = {
        ...defaultAssumptions,
        includeRpmSetup: false,
      };
      
      const result = calculateOneTimeFees(noSetup);
      expect(result).toBe(0);
    });

    it('should calculate proportional setup fee based on RPM mix', () => {
      const partial: Assumptions = {
        ...defaultAssumptions,
        ccmOnlyPercent: 50,
        rpmOnlyPercent: 25,
        bothProgramsPercent: 25,
      };
      
      const result = calculateOneTimeFees(partial);
      // 50% have RPM (25% + 25%)
      expect(result).toBeCloseTo(19.65 * 0.50, 2);
    });
  });

  describe('calculateLTV', () => {
    it('should calculate LTV with default retention', () => {
      const result = calculateLTV(defaultAssumptions);
      // (195.94 * 6) + 19.65 = 1175.64 + 19.65 = 1195.29
      expect(result).toBeCloseTo(1195.29, 2);
    });

    it('should calculate LTV with overridden retention', () => {
      const result = calculateLTV(defaultAssumptions, 12);
      // (195.94 * 12) + 19.65 = 2351.28 + 19.65 = 2370.93
      expect(result).toBeCloseTo(2370.93, 2);
    });

    it('should calculate LTV without setup fee', () => {
      const noSetup: Assumptions = {
        ...defaultAssumptions,
        includeRpmSetup: false,
      };
      
      const result = calculateLTV(noSetup);
      // 195.94 * 6 = 1175.64
      expect(result).toBeCloseTo(1175.64, 2);
    });
  });
});

// =============================================================================
// ENROLLMENT CALCULATION TESTS
// =============================================================================

describe('Enrollment Calculations', () => {
  describe('calculateEnrollmentsFromContacts', () => {
    it('should calculate correct enrollments at 8% conversion', () => {
      const result = calculateEnrollmentsFromContacts(400, 8);
      expect(result).toBe(32);
    });

    it('should calculate correct enrollments at 10% conversion', () => {
      const result = calculateEnrollmentsFromContacts(500, 10);
      expect(result).toBe(50);
    });

    it('should round to nearest integer', () => {
      const result = calculateEnrollmentsFromContacts(333, 7.5);
      // 333 * 0.075 = 24.975, rounds to 25
      expect(result).toBe(25);
    });

    it('should handle 0 contacts', () => {
      const result = calculateEnrollmentsFromContacts(0, 10);
      expect(result).toBe(0);
    });

    it('should handle 0% conversion', () => {
      const result = calculateEnrollmentsFromContacts(1000, 0);
      expect(result).toBe(0);
    });
  });

  describe('getEffectiveEnrollments', () => {
    it('should use direct enrollments override first', () => {
      const specialist = createSpecialist({ enrollmentsPerMonth: 50 });
      
      const result = getEffectiveEnrollments(specialist, defaultAssumptions, {
        enrollmentsOverride: 75,
      });
      
      expect(result).toBe(75);
    });

    it('should use specialist direct enrollments if set', () => {
      const specialist = createSpecialist({ enrollmentsPerMonth: 50 });
      
      const result = getEffectiveEnrollments(specialist, defaultAssumptions);
      
      expect(result).toBe(50);
    });

    it('should derive from contacts using default conversion rate', () => {
      const specialist = createSpecialist({
        contactsPerMonth: 400,
        enrollmentsPerMonth: null,
        conversionRate: null,
      });
      
      const result = getEffectiveEnrollments(specialist, defaultAssumptions);
      
      // 400 * 0.08 = 32
      expect(result).toBe(32);
    });

    it('should use specialist conversion rate override', () => {
      const specialist = createSpecialist({
        contactsPerMonth: 400,
        enrollmentsPerMonth: null,
        conversionRate: 12.0,
      });
      
      const result = getEffectiveEnrollments(specialist, defaultAssumptions);
      
      // 400 * 0.12 = 48
      expect(result).toBe(48);
    });

    it('should use contacts override', () => {
      const specialist = createSpecialist({
        contactsPerMonth: 400,
        enrollmentsPerMonth: null,
      });
      
      const result = getEffectiveEnrollments(specialist, defaultAssumptions, {
        contactsOverride: 600,
      });
      
      // 600 * 0.08 = 48
      expect(result).toBe(48);
    });
  });
});

// =============================================================================
// COST CALCULATION TESTS
// =============================================================================

describe('Cost Calculations', () => {
  describe('weeklyToMonthlyHours', () => {
    it('should convert 40 hours/week to monthly hours', () => {
      const result = weeklyToMonthlyHours(40);
      // 40 * (52/12) = 40 * 4.333... ≈ 173.33
      expect(result).toBeCloseTo(173.33, 2);
    });

    it('should convert 20 hours/week to monthly hours', () => {
      const result = weeklyToMonthlyHours(20);
      expect(result).toBeCloseTo(86.67, 2);
    });
  });

  describe('calculateSpecialistCost', () => {
    it('should calculate hourly cost with overhead', () => {
      const specialist = createSpecialist({
        payType: 'hourly',
        hourlyRate: 20,
        hoursWorkedPerWeek: 40,
        overheadPercent: 15,
      });
      
      const result = calculateSpecialistCost(specialist);
      
      // Base: 20 * 173.33 = 3466.67
      // Overhead: 3466.67 * 0.15 = 520.00
      // Total: 3986.67
      expect(result.baseCost).toBeCloseTo(3466.67, 2);
      expect(result.overheadCost).toBeCloseTo(520.00, 2);
      expect(result.totalMonthlyCost).toBeCloseTo(3986.67, 2);
    });

    it('should calculate salary cost with overhead', () => {
      const specialist = createSpecialist({
        payType: 'salary',
        hourlyRate: null,
        monthlySalary: 4000,
        overheadPercent: 20,
      });
      
      const result = calculateSpecialistCost(specialist);
      
      expect(result.baseCost).toBe(4000);
      expect(result.overheadCost).toBe(800);
      expect(result.totalMonthlyCost).toBe(4800);
    });

    it('should handle 0% overhead', () => {
      const specialist = createSpecialist({
        payType: 'hourly',
        hourlyRate: 25,
        hoursWorkedPerWeek: 40,
        overheadPercent: 0,
      });
      
      const result = calculateSpecialistCost(specialist);
      
      expect(result.overheadCost).toBe(0);
      expect(result.totalMonthlyCost).toBe(result.baseCost);
    });
  });
});

// =============================================================================
// ROI CALCULATION TESTS
// =============================================================================

describe('ROI Calculations', () => {
  describe('calculateROI', () => {
    it('should calculate positive ROI', () => {
      const result = calculateROI(15000, 10000);
      // ((15000 - 10000) / 10000) * 100 = 50%
      expect(result).toBe(50);
    });

    it('should calculate negative ROI', () => {
      const result = calculateROI(8000, 10000);
      // ((8000 - 10000) / 10000) * 100 = -20%
      expect(result).toBe(-20);
    });

    it('should handle zero cost', () => {
      const result = calculateROI(5000, 0);
      expect(result).toBe(Infinity);
    });

    it('should return 0 for zero revenue and cost', () => {
      const result = calculateROI(0, 0);
      expect(result).toBe(0);
    });
  });

  describe('calculateGrossProfit', () => {
    it('should calculate positive profit', () => {
      const result = calculateGrossProfit(20000, 12000);
      expect(result).toBe(8000);
    });

    it('should calculate negative profit (loss)', () => {
      const result = calculateGrossProfit(10000, 15000);
      expect(result).toBe(-5000);
    });
  });

  describe('calculateBreakevenEnrollments', () => {
    it('should calculate breakeven enrollments', () => {
      // Monthly cost: $4000, Revenue per patient: $195.94
      const result = calculateBreakevenEnrollments(4000, 195.94);
      // 4000 / 195.94 = 20.41, ceil = 21
      expect(result).toBe(21);
    });

    it('should handle zero revenue', () => {
      const result = calculateBreakevenEnrollments(4000, 0);
      expect(result).toBe(Infinity);
    });
  });

  describe('calculatePaybackPeriod', () => {
    it('should calculate payback period', () => {
      // Cost: $4000, 30 enrollments, $195.94/patient/month
      const result = calculatePaybackPeriod(4000, 30, 195.94);
      // 4000 / (30 * 195.94) = 4000 / 5878.2 = 0.68 months
      expect(result).toBeCloseTo(0.68, 2);
    });

    it('should handle zero enrollments', () => {
      const result = calculatePaybackPeriod(4000, 0, 195.94);
      expect(result).toBe(Infinity);
    });
  });
});

// =============================================================================
// SPECIALIST METRICS TESTS
// =============================================================================

describe('Specialist Metrics', () => {
  describe('calculateSpecialistMetrics', () => {
    it('should calculate all metrics for a specialist', () => {
      const specialist = createSpecialist({
        contactsPerMonth: 400,
        hourlyRate: 20,
        hoursWorkedPerWeek: 40,
        overheadPercent: 15,
      });
      
      const result = calculateSpecialistMetrics({
        specialist,
        assumptions: defaultAssumptions,
      });
      
      // Enrollments: 400 * 0.08 = 32
      expect(result.enrollments).toBe(32);
      
      // Monthly revenue: 32 * 195.94 = 6270.08
      expect(result.monthlyRevenue).toBeCloseTo(6270.08, 2);
      
      // LTV revenue: 32 * 1195.29 = 38249.28
      expect(result.ltvRevenue).toBeCloseTo(38249.28, 2);
      
      // Monthly cost: ~3986.67
      expect(result.monthlyCost).toBeCloseTo(3986.67, 2);
      
      // Check other metrics exist
      expect(result.grossProfit).toBeDefined();
      expect(result.roi).toBeDefined();
      expect(result.breakevenEnrollments).toBeDefined();
      expect(result.paybackPeriodMonths).toBeDefined();
    });
  });
});

// =============================================================================
// TEAM METRICS TESTS
// =============================================================================

describe('Team Metrics', () => {
  describe('calculateTeamMetrics', () => {
    it('should aggregate metrics across multiple specialists', () => {
      const specialists = [
        createSpecialist({ id: '1', name: 'Specialist 1', contactsPerMonth: 400 }),
        createSpecialist({ id: '2', name: 'Specialist 2', contactsPerMonth: 500 }),
      ];
      
      const result = calculateTeamMetrics(specialists, defaultAssumptions);
      
      // Total enrollments: (400 * 0.08) + (500 * 0.08) = 32 + 40 = 72
      expect(result.totalEnrollments).toBe(72);
      
      // Should have 2 specialist metrics
      expect(result.specialistMetrics).toHaveLength(2);
    });

    it('should exclude inactive specialists', () => {
      const specialists = [
        createSpecialist({ id: '1', name: 'Active', isActive: true, contactsPerMonth: 400 }),
        createSpecialist({ id: '2', name: 'Inactive', isActive: false, contactsPerMonth: 500 }),
      ];
      
      const result = calculateTeamMetrics(specialists, defaultAssumptions);
      
      // Only active specialist counted
      expect(result.totalEnrollments).toBe(32);
      expect(result.specialistMetrics).toHaveLength(1);
    });

    it('should apply conversion rate override to all specialists', () => {
      const specialists = [
        createSpecialist({ contactsPerMonth: 400 }),
      ];
      
      const result = calculateTeamMetrics(specialists, defaultAssumptions, {
        conversionRateOverride: 12.0,
      });
      
      // 400 * 0.12 = 48
      expect(result.totalEnrollments).toBe(48);
    });
  });
});

// =============================================================================
// SCENARIO COMPARISON TESTS
// =============================================================================

describe('Scenario Comparison', () => {
  describe('compareScenarios', () => {
    it('should calculate differences between scenarios', () => {
      const baseline: ReturnType<typeof calculateTeamMetrics> = {
        totalEnrollments: 100,
        totalMonthlyRevenue: 19594,
        totalLtvRevenue: 119529,
        totalMonthlyCost: 12000,
        totalCostOverHorizon: 144000,
        totalGrossProfit: -24471,
        averageRoi: -17,
        teamBreakevenEnrollments: 62,
        averagePaybackPeriod: 0.61,
        specialistMetrics: [],
      };
      
      const scenario: ReturnType<typeof calculateTeamMetrics> = {
        totalEnrollments: 125,
        totalMonthlyRevenue: 24492.5,
        totalLtvRevenue: 149411.25,
        totalMonthlyCost: 12000,
        totalCostOverHorizon: 144000,
        totalGrossProfit: 5411.25,
        averageRoi: 3.76,
        teamBreakevenEnrollments: 62,
        averagePaybackPeriod: 0.49,
        specialistMetrics: [],
      };
      
      const result = compareScenarios(baseline, scenario);
      
      expect(result.differences.enrollmentsDelta).toBe(25);
      expect(result.differences.enrollmentsDeltaPercent).toBe(25);
      expect(result.differences.grossProfitDelta).toBeCloseTo(29882.25, 2);
    });
  });
});

// =============================================================================
// UTILITY FUNCTION TESTS
// =============================================================================

describe('Utility Functions', () => {
  describe('formatCurrency', () => {
    it('should format positive currency', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
    });

    it('should format negative currency', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });

    it('should respect decimal places', () => {
      expect(formatCurrency(1234.567, 0)).toBe('$1,235');
    });
  });

  describe('formatPercent', () => {
    it('should format percentage', () => {
      expect(formatPercent(25.5)).toBe('25.5%');
    });

    it('should handle infinity', () => {
      expect(formatPercent(Infinity)).toBe('∞%');
    });
  });

  describe('formatNumber', () => {
    it('should format number with commas', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
    });

    it('should handle infinity', () => {
      expect(formatNumber(Infinity)).toBe('∞');
    });
  });

  describe('clamp', () => {
    it('should clamp value below min', () => {
      expect(clamp(-5, 0, 100)).toBe(0);
    });

    it('should clamp value above max', () => {
      expect(clamp(150, 0, 100)).toBe(100);
    });

    it('should not clamp value within range', () => {
      expect(clamp(50, 0, 100)).toBe(50);
    });
  });
});
