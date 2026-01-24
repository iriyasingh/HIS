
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
        <Button asChild variant="outline" size="sm" className="mb-4">
            <Link href="/doctor/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My Patients
            </Link>
        </Button>
        <PatientList 
            patients={patients} 
            title="All Patients"
            description="A list of all patients in the system, including discharged."
        />
      </div>
    </DashboardLayout>
  );
}
