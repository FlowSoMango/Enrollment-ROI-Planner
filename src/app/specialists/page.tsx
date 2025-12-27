'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, UserCheck, UserX } from 'lucide-react';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import SpecialistForm from '@/components/specialists/SpecialistForm';
import { PageLoading } from '@/components/ui/Loading';
import { formatCurrency } from '@/lib/calculations';
import { cn } from '@/lib/utils';
import type { EnrollmentSpecialist } from '@/types';

function SpecialistsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get('edit');

  const [specialists, setSpecialists] = useState<EnrollmentSpecialist[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpecialist, setEditingSpecialist] = useState<EnrollmentSpecialist | null>(null);

  const fetchSpecialists = useCallback(async () => {
    try {
      const response = await fetch('/api/specialists');
      const data = await response.json();
      if (data.success) {
        setSpecialists(data.data);
      }
    } catch (error) {
      console.error('Error fetching specialists:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpecialists();
  }, [fetchSpecialists]);

  useEffect(() => {
    if (editId && specialists.length > 0) {
      const specialist = specialists.find((s) => s.id === editId);
      if (specialist) {
        setEditingSpecialist(specialist);
        setIsModalOpen(true);
      }
    }
  }, [editId, specialists]);

  const handleSubmit = async (data: Partial<EnrollmentSpecialist>) => {
    const url = editingSpecialist
      ? `/api/specialists/${editingSpecialist.id}`
      : '/api/specialists';
    const method = editingSpecialist ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      await fetchSpecialists();
      handleCloseModal();
    }
  };

  const handleToggleActive = async (specialist: EnrollmentSpecialist) => {
    await fetch(`/api/specialists/${specialist.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !specialist.isActive }),
    });
    await fetchSpecialists();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this specialist?')) {
      await fetch(`/api/specialists/${id}`, { method: 'DELETE' });
      await fetchSpecialists();
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSpecialist(null);
    if (editId) {
      router.push('/specialists');
    }
  };

  if (loading) {
    return <PageLoading />;
  }

  const activeCount = specialists.filter((s) => s.isActive).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">
            Enrollment Specialists
          </h1>
          <p className="text-navy-400 mt-1">
            {activeCount} active, {specialists.length - activeCount} inactive
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingSpecialist(null);
            setIsModalOpen(true);
          }}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Specialist
        </Button>
      </div>

      {/* Specialist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {specialists.map((specialist) => (
          <div
            key={specialist.id}
            className={cn(
              'card p-6 card-hover cursor-pointer',
              !specialist.isActive && 'opacity-60'
            )}
            onClick={() => {
              setEditingSpecialist(specialist);
              setIsModalOpen(true);
            }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    specialist.isActive
                      ? 'bg-teal-500/20 text-teal-400'
                      : 'bg-navy-700 text-navy-400'
                  )}
                >
                  {specialist.isActive ? (
                    <UserCheck className="w-5 h-5" />
                  ) : (
                    <UserX className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-white">{specialist.name}</h3>
                  <span
                    className={cn(
                      'text-xs',
                      specialist.isActive ? 'text-teal-400' : 'text-navy-500'
                    )}
                  >
                    {specialist.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-navy-400">Pay Type</span>
                <span className="text-navy-200 capitalize">
                  {specialist.payType}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-400">
                  {specialist.payType === 'hourly' ? 'Hourly Rate' : 'Salary'}
                </span>
                <span className="font-mono text-navy-200">
                  {specialist.payType === 'hourly'
                    ? `${formatCurrency(specialist.hourlyRate || 0)}/hr`
                    : `${formatCurrency(specialist.monthlySalary || 0)}/mo`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-400">Hours/Week</span>
                <span className="font-mono text-navy-200">
                  {specialist.hoursWorkedPerWeek}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-navy-400">Contacts/Month</span>
                <span className="font-mono text-navy-200">
                  {specialist.contactsPerMonth}
                </span>
              </div>
              {specialist.conversionRate && (
                <div className="flex justify-between">
                  <span className="text-navy-400">Conversion Rate</span>
                  <span className="font-mono text-teal-400">
                    {specialist.conversionRate}%
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4 pt-4 border-t border-navy-700/50">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleActive(specialist);
                }}
                className="flex-1"
              >
                {specialist.isActive ? 'Deactivate' : 'Activate'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(specialist.id);
                }}
                className="text-coral-400 hover:text-coral-300"
              >
                Delete
              </Button>
            </div>
          </div>
        ))}

        {/* Add New Card */}
        <button
          onClick={() => {
            setEditingSpecialist(null);
            setIsModalOpen(true);
          }}
          className="card p-6 border-dashed border-2 border-navy-600 hover:border-teal-500/50 transition-colors flex flex-col items-center justify-center min-h-[280px] group"
        >
          <div className="w-12 h-12 rounded-xl bg-navy-800 flex items-center justify-center group-hover:bg-teal-500/20 transition-colors">
            <Plus className="w-6 h-6 text-navy-400 group-hover:text-teal-400 transition-colors" />
          </div>
          <span className="mt-4 text-navy-400 group-hover:text-navy-200 transition-colors">
            Add New Specialist
          </span>
        </button>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingSpecialist ? 'Edit Specialist' : 'Add Specialist'}
        size="lg"
      >
        <SpecialistForm
          specialist={editingSpecialist}
          onSubmit={handleSubmit}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
}

export default function SpecialistsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SpecialistsContent />
    </Suspense>
  );
}
