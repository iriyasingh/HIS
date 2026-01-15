'use client';
import DashboardLayout from '@/components/dashboard/layout';
import { LabPatientList } from '@/components/dashboard/labs/lab-patient-list';
import { patients } from '@/lib/data';

export default function LabsDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">
            Lab &amp; Radiology
          </h1>
          <p className="text-muted-foreground">
            View patient list and upload diagnostic reports.
          </p>
        </div>
        <LabPatientList patients={admittedPatients} />
      </div>
    </DashboardLayout>
  );
}
