import DashboardLayout from '@/components/dashboard/layout';
import { PatientList } from '@/components/dashboard/doctor/patient-list';
import { patients } from '@/lib/data';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';


export default function AllPatientsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <Button asChild variant="outline" size="sm" className="mb-4">
              <Link href="/doctor/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to My Patients
              </Link>
          </Button>
          <h1 className="font-headline text-3xl font-bold tracking-tight">All Patients</h1>
          <p className="text-muted-foreground">
            A list of all patients in the system, including discharged.
          </p>
        </div>
        <PatientList patients={patients} />
      </div>
    </DashboardLayout>
  );
}
