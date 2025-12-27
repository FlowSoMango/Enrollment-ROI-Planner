// Core domain types

export interface RevenueAssumptions {
  ccmFirstUnit: number;
  ccmSecondUnit: number;
  rpmFirstUnit: number;
  rpmSecondUnit: number;
  rpmSetupFee: number;
  includeRpmSetup: boolean;
}

export interface RetentionAssumptions {
  averageRetentionMonths: number;
}

export interface ConversionAssumptions {
  defaultConversionRate: number;
}

export interface ProgramMixAssumptions {
  ccmOnlyPercent: number;
  rpmOnlyPercent: number;
  bothProgramsPercent: number;
}

export interface Assumptions extends RevenueAssumptions, RetentionAssumptions, ConversionAssumptions, ProgramMixAssumptions {
  id: string;
  planningHorizonMonths: number;
  createdAt: Date;
  updatedAt: Date;
}

export type PayType = 'hourly' | 'salary';

export interface EnrollmentSpecialist {
  id: string;
  name: string;
  payType: PayType;
  hourlyRate: number | null;
  monthlySalary: number | null;
  hoursWorkedPerWeek: number;
  overheadPercent: number;
  contactsPerMonth: number;
  enrollmentsPerMonth: number | null;
  conversionRate: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSpecialistInput {
  name: string;
  payType: PayType;
  hourlyRate?: number | null;
  monthlySalary?: number | null;
  hoursWorkedPerWeek?: number;
  overheadPercent?: number;
  contactsPerMonth?: number;
  enrollmentsPerMonth?: number | null;
  conversionRate?: number | null;
}

export interface UpdateSpecialistInput extends Partial<CreateSpecialistInput> {
  isActive?: boolean;
}

export interface Scenario {
  id: string;
  name: string;
  description: string | null;
  conversionRateOverride: number | null;
  retentionMonthsOverride: number | null;
  includeRpmSetupOverride: boolean | null;
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
  specialists?: ScenarioSpecialist[];
}

export interface ScenarioSpecialist {
  id: string;
  scenarioId: string;
  specialistId: string;
  contactsOverride: number | null;
  enrollmentsOverride: number | null;
  conversionRateOverride: number | null;
  isIncluded: boolean;
  createdAt: Date;
  updatedAt: Date;
  specialist?: EnrollmentSpecialist;
}

export interface CreateScenarioInput {
  name: string;
  description?: string;
  conversionRateOverride?: number | null;
  retentionMonthsOverride?: number | null;
  includeRpmSetupOverride?: boolean | null;
}

// Calculation result types

export interface MonthlyRevenueBreakdown {
  ccmRevenue: number;
  rpmRevenue: number;
  totalMonthlyRevenue: number;
}

export interface SpecialistCost {
  baseCost: number;
  overheadCost: number;
  totalMonthlyCost: number;
}

export interface SpecialistMetrics {
  specialistId: string;
  specialistName: string;
  enrollments: number;
  monthlyRevenue: number;
  ltvRevenue: number;
  monthlyCost: number;
  totalCostOverHorizon: number;
  grossProfit: number;
  roi: number;
  breakevenEnrollments: number;
  paybackPeriodMonths: number;
}

export interface TeamMetrics {
  totalEnrollments: number;
  totalMonthlyRevenue: number;
  totalLtvRevenue: number;
  totalMonthlyCost: number;
  totalCostOverHorizon: number;
  totalGrossProfit: number;
  averageRoi: number;
  teamBreakevenEnrollments: number;
  averagePaybackPeriod: number;
  specialistMetrics: SpecialistMetrics[];
}

export interface ScenarioComparison {
  baseline: TeamMetrics;
  scenario: TeamMetrics;
  differences: {
    enrollmentsDelta: number;
    enrollmentsDeltaPercent: number;
    monthlyRevenueDelta: number;
    monthlyRevenueDeltaPercent: number;
    ltvRevenueDelta: number;
    ltvRevenueDeltaPercent: number;
    grossProfitDelta: number;
    grossProfitDeltaPercent: number;
    roiDelta: number;
  };
}

// Input types for calculations

export interface CalculationInput {
  specialist: EnrollmentSpecialist;
  assumptions: Assumptions;
  conversionRateOverride?: number | null;
  retentionMonthsOverride?: number | null;
  contactsOverride?: number | null;
  enrollmentsOverride?: number | null;
}

// CSV Export types

export interface ExportRow {
  specialistName: string;
  enrollments: number;
  monthlyRevenue: number;
  ltvRevenue: number;
  monthlyCost: number;
  grossProfit: number;
  roi: number;
  breakevenEnrollments: number;
  paybackPeriodMonths: number;
}

// API Response types

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Form state types

export interface SpecialistFormState {
  name: string;
  payType: PayType;
  hourlyRate: string;
  monthlySalary: string;
  hoursWorkedPerWeek: string;
  overheadPercent: string;
  contactsPerMonth: string;
  enrollmentsPerMonth: string;
  conversionRate: string;
  useDirectEnrollments: boolean;
}

export interface AssumptionsFormState {
  ccmFirstUnit: string;
  ccmSecondUnit: string;
  rpmFirstUnit: string;
  rpmSecondUnit: string;
  rpmSetupFee: string;
  includeRpmSetup: boolean;
  averageRetentionMonths: string;
  defaultConversionRate: string;
  ccmOnlyPercent: string;
  rpmOnlyPercent: string;
  bothProgramsPercent: string;
  planningHorizonMonths: string;
}
