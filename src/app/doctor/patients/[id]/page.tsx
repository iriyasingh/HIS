import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import DashboardLayout from '@/components/dashboard/layout';
import { Button } from '@/components/ui/button';
import { getPatientById } from '@/lib/data';
import { PatientDetailsView } from '@/components/dashboard/doctor/patient-details-view';


export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const awaitedParams = await params;
  const patient = getPatientById(awaitedParams.id);

  if (!patient) {
    notFound();
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <Button asChild variant="outline" size="sm" className="mb-4">
            <Link href="/doctor/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Patient List
            </Link>
          </Button>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Patient Record</h1>
        </div>

        <PatientDetailsView patient={patient} />
      </div>
    </DashboardLayout>
  );
}
