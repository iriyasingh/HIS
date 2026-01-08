import DashboardLayout from '@/components/dashboard/layout';
import { PatientPortal } from '@/components/dashboard/patient/patient-portal';
import { getPatientById } from '@/lib/data';
import { notFound } from 'next/navigation';

// Assuming patient with id 'patient-1' is logged in for this prototype
const PATIENT_ID = 'patient-1';

export default function PatientDashboardPage() {
  const patient = getPatientById(PATIENT_ID);
  
  if (!patient) {
    notFound();
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">My Health Portal</h1>
          <p className="text-muted-foreground">
            Welcome, {patient.name}. Here is your health and billing information.
          </p>
        </div>
        <PatientPortal patient={patient} />
      </div>
    </DashboardLayout>
  );
}
