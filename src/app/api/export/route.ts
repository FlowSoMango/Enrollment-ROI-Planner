import { NextResponse } from 'next/server';
import { specialists, assumptions } from '@/lib/db';
import { calculateTeamMetrics } from '@/lib/calculations';
import { generateCSV } from '@/lib/utils';
import type { ExportRow } from '@/types';

export async function GET() {
  try {
    const specialistsList = specialists.findMany().filter(s => s.isActive);
    const assumptionsData = assumptions.get();

    const teamMetrics = calculateTeamMetrics(specialistsList, assumptionsData);

    const exportData: ExportRow[] = teamMetrics.specialistMetrics.map((m) => ({
      specialistName: m.specialistName,
      enrollments: m.enrollments,
      monthlyRevenue: m.monthlyRevenue,
      ltvRevenue: m.ltvRevenue,
      monthlyCost: m.monthlyCost,
      grossProfit: m.grossProfit,
      roi: m.roi,
      breakevenEnrollments: m.breakevenEnrollments,
      paybackPeriodMonths: m.paybackPeriodMonths,
    }));

    // Add totals row
    exportData.push({
      specialistName: 'TOTAL',
      enrollments: teamMetrics.totalEnrollments,
      monthlyRevenue: teamMetrics.totalMonthlyRevenue,
      ltvRevenue: teamMetrics.totalLtvRevenue,
      monthlyCost: teamMetrics.totalMonthlyCost,
      grossProfit: teamMetrics.totalGrossProfit,
      roi: teamMetrics.averageRoi,
      breakevenEnrollments: teamMetrics.teamBreakevenEnrollments,
      paybackPeriodMonths: teamMetrics.averagePaybackPeriod,
    });

    const headers: { key: keyof ExportRow; label: string }[] = [
      { key: 'specialistName', label: 'Specialist' },
      { key: 'enrollments', label: 'Enrollments' },
      { key: 'monthlyRevenue', label: 'Monthly Revenue ($)' },
      { key: 'ltvRevenue', label: 'LTV Revenue ($)' },
      { key: 'monthlyCost', label: 'Monthly Cost ($)' },
      { key: 'grossProfit', label: 'Gross Profit ($)' },
      { key: 'roi', label: 'ROI (%)' },
      { key: 'breakevenEnrollments', label: 'Breakeven Enrollments' },
      { key: 'paybackPeriodMonths', label: 'Payback Period (months)' },
    ];

    const csv = generateCSV(exportData, headers);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="enrollment-roi-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('Error exporting CSV:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to export CSV' },
      { status: 500 }
    );
  }
}
