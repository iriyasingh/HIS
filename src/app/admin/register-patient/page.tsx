'use client';

import DashboardLayout from '@/components/dashboard/layout';
import { PatientRegistrationForm } from '@/components/dashboard/admin/patient-registration-form';
import { users, beds } from '@/lib/data';

export default function RegisterPatientPage() {
  const doctors = users.filter(u => u.role === 'Doctor');
  const availableBeds = beds.filter(b => b.status === 'available');

  return (
    <DashboardLayout>
      <div className="flex flex-1 flex-col gap-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Patient Registration</h1>
          <p className="text-muted-foreground">
            Register a new patient in the Drishya360 system.
          </p>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <PatientRegistrationForm doctors={doctors} availableBeds={availableBeds} />
        </div>
      </div>
    </DashboardLayout>
  );
}
