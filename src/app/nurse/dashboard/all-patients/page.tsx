import DashboardLayout from '@/components/dashboard/layout';
import { patients } from '@/lib/data';
import { NurseStation } from '@/components/dashboard/nurse/nurse-station';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AllPatientsPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
            <Button asChild variant="outline" size="sm" className="mb-4">
                <Link href="/nurse/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
                </Link>
            </Button>
            <h1 className="font-headline text-3xl font-bold tracking-tight">All Patients</h1>
            <p className="text-muted-foreground">
                View all admitted patients and manage nursing tasks.
            </p>
        </div>
        <NurseStation patients={admittedPatients} />
      </div>
    </DashboardLayout>
  );
}
