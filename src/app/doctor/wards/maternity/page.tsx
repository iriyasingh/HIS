import DashboardLayout from '@/components/dashboard/layout';
import { PatientList } from '@/components/dashboard/doctor/patient-list';
import { patients, beds } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MaternityPatientsPage() {
  const wardBeds = beds.filter(bed => bed.ward === 'Maternity' && bed.patientId);
  const patientIdsInWard = wardBeds.map(bed => bed.patientId);
  const wardPatients = patients.filter(patient => patientIdsInWard.includes(patient.id));

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <Button asChild variant="outline" size="sm" className="mb-4">
              <Link href="/doctor/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
              </Link>
          </Button>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Maternity Ward Patients</h1>
          <p className="text-muted-foreground">
              A list of all patients currently in the Maternity ward.
          </p>
        </div>
        <PatientList patients={wardPatients} />
      </div>
    </DashboardLayout>
  );
}
