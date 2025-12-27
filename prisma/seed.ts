import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default assumptions
  await prisma.assumptions.upsert({
    where: { id: 'default' },
    update: {},
    create: {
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
    },
  });
  console.log('✅ Created default assumptions');

  // Create sample enrollment specialists
  const specialists = [
    {
      name: 'Sarah Johnson',
      payType: 'hourly',
      hourlyRate: 22.00,
      monthlySalary: null,
      hoursWorkedPerWeek: 40,
      overheadPercent: 15,
      contactsPerMonth: 450,
      enrollmentsPerMonth: null,
      conversionRate: null,
      isActive: true,
    },
    {
      name: 'Michael Chen',
      payType: 'hourly',
      hourlyRate: 25.00,
      monthlySalary: null,
      hoursWorkedPerWeek: 40,
      overheadPercent: 15,
      contactsPerMonth: 520,
      enrollmentsPerMonth: null,
      conversionRate: 10.0, // Higher performer
      isActive: true,
    },
    {
      name: 'Emily Rodriguez',
      payType: 'salary',
      hourlyRate: null,
      monthlySalary: 4200,
      hoursWorkedPerWeek: 40,
      overheadPercent: 20,
      contactsPerMonth: 400,
      enrollmentsPerMonth: null,
      conversionRate: null,
      isActive: true,
    },
    {
      name: 'David Thompson',
      payType: 'hourly',
      hourlyRate: 20.00,
      monthlySalary: null,
      hoursWorkedPerWeek: 32, // Part-time
      overheadPercent: 10,
      contactsPerMonth: 300,
      enrollmentsPerMonth: null,
      conversionRate: 7.5,
      isActive: true,
    },
    {
      name: 'Jessica Martinez',
      payType: 'salary',
      hourlyRate: null,
      monthlySalary: 4800,
      hoursWorkedPerWeek: 40,
      overheadPercent: 18,
      contactsPerMonth: 580,
      enrollmentsPerMonth: null,
      conversionRate: 12.0, // Top performer
      isActive: true,
    },
  ];

  for (const specialist of specialists) {
    await prisma.enrollmentSpecialist.create({
      data: specialist,
    });
  }
  console.log(`✅ Created ${specialists.length} enrollment specialists`);

  // Create baseline scenario
  const baselineScenario = await prisma.scenario.create({
    data: {
      name: 'Current Baseline',
      description: 'Current team performance with existing conversion rates',
      isBaseline: true,
      conversionRateOverride: null,
      retentionMonthsOverride: null,
      includeRpmSetupOverride: null,
    },
  });
  console.log('✅ Created baseline scenario');

  // Create an optimistic scenario
  await prisma.scenario.create({
    data: {
      name: 'Improved Conversion',
      description: 'What if we increase conversion rate by 25%?',
      isBaseline: false,
      conversionRateOverride: 10.0, // Up from 8%
      retentionMonthsOverride: null,
      includeRpmSetupOverride: null,
    },
  });
  console.log('✅ Created optimistic scenario');

  // Create a growth scenario
  await prisma.scenario.create({
    data: {
      name: 'Extended Retention',
      description: 'Impact of improving patient retention to 9 months',
      isBaseline: false,
      conversionRateOverride: null,
      retentionMonthsOverride: 9, // Up from 6
      includeRpmSetupOverride: null,
    },
  });
  console.log('✅ Created growth scenario');

  console.log('\n🎉 Seeding complete!');
  console.log('\nSummary:');
  console.log('- 1 assumptions configuration');
  console.log(`- ${specialists.length} enrollment specialists`);
  console.log('- 3 scenarios (1 baseline, 2 comparison)');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
