'use client';

import { useState, useEffect } from 'react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Toggle from '@/components/ui/Toggle';
import type { EnrollmentSpecialist, PayType } from '@/types';

interface SpecialistFormProps {
  specialist?: EnrollmentSpecialist | null;
  onSubmit: (data: Partial<EnrollmentSpecialist>) => Promise<void>;
  onCancel: () => void;
}

export default function SpecialistForm({ specialist, onSubmit, onCancel }: SpecialistFormProps) {
  const [loading, setLoading] = useState(false);
  const [useDirectEnrollments, setUseDirectEnrollments] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    payType: 'hourly' as PayType,
    hourlyRate: '',
    monthlySalary: '',
    hoursWorkedPerWeek: '40',
    overheadPercent: '15',
    contactsPerMonth: '400',
    enrollmentsPerMonth: '',
    conversionRate: '',
  });

  useEffect(() => {
    if (specialist) {
      setFormData({
        name: specialist.name,
        payType: specialist.payType as PayType,
        hourlyRate: specialist.hourlyRate?.toString() ?? '',
        monthlySalary: specialist.monthlySalary?.toString() ?? '',
        hoursWorkedPerWeek: specialist.hoursWorkedPerWeek.toString(),
        overheadPercent: specialist.overheadPercent.toString(),
        contactsPerMonth: specialist.contactsPerMonth.toString(),
        enrollmentsPerMonth: specialist.enrollmentsPerMonth?.toString() ?? '',
        conversionRate: specialist.conversionRate?.toString() ?? '',
      });
      setUseDirectEnrollments(specialist.enrollmentsPerMonth !== null);
    }
  }, [specialist]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data: Partial<EnrollmentSpecialist> = {
        name: formData.name,
        payType: formData.payType,
        hourlyRate: formData.payType === 'hourly' ? parseFloat(formData.hourlyRate) || null : null,
        monthlySalary: formData.payType === 'salary' ? parseFloat(formData.monthlySalary) || null : null,
        hoursWorkedPerWeek: parseFloat(formData.hoursWorkedPerWeek) || 40,
        overheadPercent: parseFloat(formData.overheadPercent) || 0,
        contactsPerMonth: parseInt(formData.contactsPerMonth) || 0,
        enrollmentsPerMonth: useDirectEnrollments ? parseInt(formData.enrollmentsPerMonth) || null : null,
        conversionRate: formData.conversionRate ? parseFloat(formData.conversionRate) : null,
      };

      await onSubmit(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div>
        <Input
          label="Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter specialist name"
          required
        />
      </div>

      {/* Compensation */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-navy-300">Compensation</h3>
        
        <Select
          label="Pay Type"
          value={formData.payType}
          onChange={(e) => setFormData({ ...formData, payType: e.target.value as PayType })}
          options={[
            { value: 'hourly', label: 'Hourly' },
            { value: 'salary', label: 'Salary' },
          ]}
        />

        <div className="grid grid-cols-2 gap-4">
          {formData.payType === 'hourly' ? (
            <Input
              label="Hourly Rate ($)"
              type="number"
              step="0.01"
              min="0"
              value={formData.hourlyRate}
              onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
              placeholder="20.00"
              required
            />
          ) : (
            <Input
              label="Monthly Salary ($)"
              type="number"
              step="0.01"
              min="0"
              value={formData.monthlySalary}
              onChange={(e) => setFormData({ ...formData, monthlySalary: e.target.value })}
              placeholder="4000"
              required
            />
          )}

          <Input
            label="Hours/Week"
            type="number"
            min="0"
            max="80"
            value={formData.hoursWorkedPerWeek}
            onChange={(e) => setFormData({ ...formData, hoursWorkedPerWeek: e.target.value })}
            placeholder="40"
          />
        </div>

        <Input
          label="Overhead (%)"
          type="number"
          step="0.1"
          min="0"
          max="100"
          value={formData.overheadPercent}
          onChange={(e) => setFormData({ ...formData, overheadPercent: e.target.value })}
          placeholder="15"
          hint="Benefits, taxes, equipment, etc."
        />
      </div>

      {/* Performance */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-navy-300">Performance Metrics</h3>

        <Toggle
          label="Enter enrollments directly"
          description="Instead of calculating from contacts × conversion rate"
          checked={useDirectEnrollments}
          onChange={setUseDirectEnrollments}
        />

        {useDirectEnrollments ? (
          <Input
            label="Monthly Enrollments"
            type="number"
            min="0"
            value={formData.enrollmentsPerMonth}
            onChange={(e) => setFormData({ ...formData, enrollmentsPerMonth: e.target.value })}
            placeholder="30"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Contacts/Month"
              type="number"
              min="0"
              value={formData.contactsPerMonth}
              onChange={(e) => setFormData({ ...formData, contactsPerMonth: e.target.value })}
              placeholder="400"
            />
            <Input
              label="Conversion Rate Override (%)"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={formData.conversionRate}
              onChange={(e) => setFormData({ ...formData, conversionRate: e.target.value })}
              placeholder="Leave blank for default"
              hint="Leave empty to use global default"
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t border-navy-700/50">
        <Button
          type="submit"
          loading={loading}
          className="flex-1"
        >
          {specialist ? 'Update Specialist' : 'Add Specialist'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
