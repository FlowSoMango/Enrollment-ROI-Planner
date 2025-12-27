'use client';

import { useState } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/calculations';
import type { SpecialistMetrics } from '@/types';

type SortField = 'name' | 'enrollments' | 'monthlyRevenue' | 'ltvRevenue' | 'grossProfit' | 'roi';
type SortDirection = 'asc' | 'desc';

interface SpecialistTableProps {
  metrics: SpecialistMetrics[];
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function SpecialistTable({ metrics, onEdit, onDelete }: SpecialistTableProps) {
  const [sortField, setSortField] = useState<SortField>('enrollments');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedMetrics = [...metrics].sort((a, b) => {
    let aValue: string | number = a[sortField as keyof SpecialistMetrics] as string | number;
    let bValue: string | number = b[sortField as keyof SpecialistMetrics] as string | number;

    if (sortField === 'name') {
      aValue = a.specialistName;
      bValue = b.specialistName;
    }

    if (typeof aValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue as string)
        : (bValue as string).localeCompare(aValue);
    }

    return sortDirection === 'asc'
      ? (aValue as number) - (bValue as number)
      : (bValue as number) - (aValue as number);
  });

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-navy-400 bg-navy-800/50 cursor-pointer hover:text-navy-200 transition-colors"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field ? (
          sortDirection === 'asc' ? (
            <ArrowUp className="w-3 h-3" />
          ) : (
            <ArrowDown className="w-3 h-3" />
          )
        ) : (
          <ArrowUpDown className="w-3 h-3 opacity-50" />
        )}
      </div>
    </th>
  );

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <SortHeader field="name">Specialist</SortHeader>
            <SortHeader field="enrollments">Enrollments</SortHeader>
            <SortHeader field="monthlyRevenue">Monthly Rev</SortHeader>
            <SortHeader field="ltvRevenue">LTV Revenue</SortHeader>
            <SortHeader field="grossProfit">Gross Profit</SortHeader>
            <SortHeader field="roi">ROI</SortHeader>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-navy-400 bg-navy-800/50">
              Breakeven
            </th>
            {(onEdit || onDelete) && (
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-navy-400 bg-navy-800/50 w-12">
                
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sortedMetrics.map((m) => (
            <tr key={m.specialistId} className="group">
              <td className="px-4 py-3">
                <span className="font-medium text-white">{m.specialistName}</span>
              </td>
              <td className="px-4 py-3 font-mono">
                {formatNumber(m.enrollments)}
              </td>
              <td className="px-4 py-3 font-mono">
                {formatCurrency(m.monthlyRevenue, 0)}
              </td>
              <td className="px-4 py-3 font-mono">
                {formatCurrency(m.ltvRevenue, 0)}
              </td>
              <td className={cn(
                'px-4 py-3 font-mono',
                m.grossProfit >= 0 ? 'text-teal-400' : 'text-coral-400'
              )}>
                {formatCurrency(m.grossProfit, 0)}
              </td>
              <td className={cn(
                'px-4 py-3 font-mono font-medium',
                m.roi >= 0 ? 'text-teal-400' : 'text-coral-400'
              )}>
                {formatPercent(m.roi)}
              </td>
              <td className="px-4 py-3">
                <span className="text-navy-400">
                  {formatNumber(m.breakevenEnrollments)} enrollments
                </span>
              </td>
              {(onEdit || onDelete) && (
                <td className="px-4 py-3 text-right relative">
                  <button
                    onClick={() => setActiveMenu(activeMenu === m.specialistId ? null : m.specialistId)}
                    className="p-1.5 rounded-lg text-navy-400 hover:text-white hover:bg-navy-800/50 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  
                  {activeMenu === m.specialistId && (
                    <div className="absolute right-0 top-full mt-1 z-10 bg-navy-800 border border-navy-600 rounded-lg shadow-xl py-1 min-w-[120px]">
                      {onEdit && (
                        <button
                          onClick={() => {
                            onEdit(m.specialistId);
                            setActiveMenu(null);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-navy-200 hover:bg-navy-700 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                          Edit
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={() => {
                            onDelete(m.specialistId);
                            setActiveMenu(null);
                          }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-sm text-coral-400 hover:bg-navy-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      
      {metrics.length === 0 && (
        <div className="px-4 py-12 text-center text-navy-400">
          No specialists found. Add your first enrollment specialist to get started.
        </div>
      )}
    </div>
  );
}
