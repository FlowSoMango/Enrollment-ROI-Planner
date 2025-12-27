/**
 * In-memory data store with file persistence
 * Uses JSON files for simple persistence without native dependencies
 */

import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import type { EnrollmentSpecialist, Assumptions, Scenario } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const SPECIALISTS_FILE = path.join(DATA_DIR, 'specialists.json');
const ASSUMPTIONS_FILE = path.join(DATA_DIR, 'assumptions.json');
const SCENARIOS_FILE = path.join(DATA_DIR, 'scenarios.json');

// Ensure data directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Generic read/write functions
function readJsonFile<T>(filePath: string, defaultValue: T): T {
  ensureDataDir();
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error);
  }
  return defaultValue;
}

function writeJsonFile<T>(filePath: string, data: T): void {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Default assumptions
const DEFAULT_ASSUMPTIONS: Assumptions = {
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

// Specialists CRUD
export const specialists = {
  findMany(): EnrollmentSpecialist[] {
    const data = readJsonFile<EnrollmentSpecialist[]>(SPECIALISTS_FILE, []);
    return data.map(s => ({
      ...s,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
    }));
  },

  findById(id: string): EnrollmentSpecialist | null {
    const all = this.findMany();
    return all.find(s => s.id === id) || null;
  },

  create(data: Partial<EnrollmentSpecialist>): EnrollmentSpecialist {
    const all = this.findMany();
    const now = new Date();
    
    const newSpecialist: EnrollmentSpecialist = {
      id: uuidv4(),
      name: data.name || 'New Specialist',
      payType: data.payType || 'hourly',
      hourlyRate: data.hourlyRate ?? null,
      monthlySalary: data.monthlySalary ?? null,
      hoursWorkedPerWeek: data.hoursWorkedPerWeek ?? 40,
      overheadPercent: data.overheadPercent ?? 0,
      contactsPerMonth: data.contactsPerMonth ?? 0,
      enrollmentsPerMonth: data.enrollmentsPerMonth ?? null,
      conversionRate: data.conversionRate ?? null,
      isActive: data.isActive !== false,
      createdAt: now,
      updatedAt: now,
    };

    all.push(newSpecialist);
    writeJsonFile(SPECIALISTS_FILE, all);
    return newSpecialist;
  },

  update(id: string, data: Partial<EnrollmentSpecialist>): EnrollmentSpecialist | null {
    const all = this.findMany();
    const index = all.findIndex(s => s.id === id);
    if (index === -1) return null;

    const updated: EnrollmentSpecialist = {
      ...all[index],
      ...data,
      id: all[index].id,
      createdAt: all[index].createdAt,
      updatedAt: new Date(),
    };

    all[index] = updated;
    writeJsonFile(SPECIALISTS_FILE, all);
    return updated;
  },

  delete(id: string): boolean {
    const all = this.findMany();
    const filtered = all.filter(s => s.id !== id);
    if (filtered.length === all.length) return false;
    writeJsonFile(SPECIALISTS_FILE, filtered);
    return true;
  },
};

// Assumptions CRUD
export const assumptions = {
  get(): Assumptions {
    const data = readJsonFile<Assumptions | null>(ASSUMPTIONS_FILE, null);
    if (!data) {
      writeJsonFile(ASSUMPTIONS_FILE, DEFAULT_ASSUMPTIONS);
      return { ...DEFAULT_ASSUMPTIONS };
    }
    return {
      ...data,
      createdAt: new Date(data.createdAt),
      updatedAt: new Date(data.updatedAt),
    };
  },

  update(data: Partial<Assumptions>): Assumptions {
    const current = this.get();
    const updated: Assumptions = {
      ...current,
      ...data,
      id: 'default',
      updatedAt: new Date(),
    };
    writeJsonFile(ASSUMPTIONS_FILE, updated);
    return updated;
  },
};

// Scenarios CRUD
export const scenarios = {
  findMany(): Scenario[] {
    const data = readJsonFile<Scenario[]>(SCENARIOS_FILE, []);
    return data.map(s => ({
      ...s,
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
    }));
  },

  findById(id: string): Scenario | null {
    const all = this.findMany();
    return all.find(s => s.id === id) || null;
  },

  create(data: Partial<Scenario>): Scenario {
    const all = this.findMany();
    const now = new Date();
    
    const newScenario: Scenario = {
      id: uuidv4(),
      name: data.name || 'New Scenario',
      description: data.description || null,
      conversionRateOverride: data.conversionRateOverride ?? null,
      retentionMonthsOverride: data.retentionMonthsOverride ?? null,
      includeRpmSetupOverride: data.includeRpmSetupOverride ?? null,
      isBaseline: data.isBaseline || false,
      createdAt: now,
      updatedAt: now,
    };

    all.push(newScenario);
    writeJsonFile(SCENARIOS_FILE, all);
    return newScenario;
  },

  update(id: string, data: Partial<Scenario>): Scenario | null {
    const all = this.findMany();
    const index = all.findIndex(s => s.id === id);
    if (index === -1) return null;

    const updated: Scenario = {
      ...all[index],
      ...data,
      id: all[index].id,
      isBaseline: all[index].isBaseline,
      createdAt: all[index].createdAt,
      updatedAt: new Date(),
    };

    all[index] = updated;
    writeJsonFile(SCENARIOS_FILE, all);
    return updated;
  },

  delete(id: string): boolean {
    const all = this.findMany();
    const scenario = all.find(s => s.id === id);
    if (!scenario || scenario.isBaseline) return false;
    
    const filtered = all.filter(s => s.id !== id);
    writeJsonFile(SCENARIOS_FILE, filtered);
    return true;
  },
};

// Initialize with seed data if empty
export function seedDatabase() {
  // Seed specialists if empty
  if (specialists.findMany().length === 0) {
    const seedSpecialists = [
      {
        name: 'Sarah Johnson',
        payType: 'hourly' as const,
        hourlyRate: 22.00,
        hoursWorkedPerWeek: 40,
        overheadPercent: 15,
        contactsPerMonth: 450,
      },
      {
        name: 'Michael Chen',
        payType: 'hourly' as const,
        hourlyRate: 25.00,
        hoursWorkedPerWeek: 40,
        overheadPercent: 15,
        contactsPerMonth: 520,
        conversionRate: 10.0,
      },
      {
        name: 'Emily Rodriguez',
        payType: 'salary' as const,
        monthlySalary: 4200,
        hoursWorkedPerWeek: 40,
        overheadPercent: 20,
        contactsPerMonth: 400,
      },
      {
        name: 'David Thompson',
        payType: 'hourly' as const,
        hourlyRate: 20.00,
        hoursWorkedPerWeek: 32,
        overheadPercent: 10,
        contactsPerMonth: 300,
        conversionRate: 7.5,
      },
      {
        name: 'Jessica Martinez',
        payType: 'salary' as const,
        monthlySalary: 4800,
        hoursWorkedPerWeek: 40,
        overheadPercent: 18,
        contactsPerMonth: 580,
        conversionRate: 12.0,
      },
    ];

    seedSpecialists.forEach(s => specialists.create(s));
    console.log('✅ Seeded specialists');
  }

  // Seed scenarios if empty
  if (scenarios.findMany().length === 0) {
    scenarios.create({
      name: 'Current Baseline',
      description: 'Current team performance with existing conversion rates',
      isBaseline: true,
    });

    scenarios.create({
      name: 'Improved Conversion',
      description: 'What if we increase conversion rate by 25%?',
      conversionRateOverride: 10.0,
    });

    scenarios.create({
      name: 'Extended Retention',
      description: 'Impact of improving patient retention to 9 months',
      retentionMonthsOverride: 9,
    });

    console.log('✅ Seeded scenarios');
  }

  // Initialize assumptions
  assumptions.get();
  console.log('✅ Initialized assumptions');
}

export default { specialists, assumptions, scenarios, seedDatabase };
