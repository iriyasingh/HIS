import DashboardLayout from '@/components/dashboard/layout';
import { PrescriptionQueue } from '@/components/dashboard/pharmacy/prescription-queue';
import { patients } from '@/lib/data';

export default function PharmacyDashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Prescription Queue</h1>
          <p className="text-muted-foreground">
            Review and dispense pending electronic prescriptions.
          </p>
        </div>
        <PrescriptionQueue patients={patients} />
      </div>
    </DashboardLayout>
  );
}
