import DashboardLayout from '@/components/dashboard/layout';
import { patients } from '@/lib/data';
import { NurseStation } from '@/components/dashboard/nurse/nurse-station';

export default function NurseDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Nurse Station</h1>
          <p className="text-muted-foreground">
            View all admitted patients and manage nursing tasks.
          </p>
        </div>
        <NurseStation patients={admittedPatients} />
      </div>
    </DashboardLayout>
  );
}
