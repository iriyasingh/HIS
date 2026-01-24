import DashboardLayout from '@/components/dashboard/layout';
import { ShiftHandoverForm } from '@/components/dashboard/nurse/shift-handover-form';
import { users, patients } from '@/lib/data';

export default function ShiftHandoverPage() {
  const nurses = users.filter(u => u.role === 'Nurse');
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  // Assuming the logged in nurse is user-3, 'Chloe Bennett'
  const currentNurseId = 'user-3';

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Shift Handover</h1>
          <p className="text-muted-foreground">
            Transfer responsibility and provide notes for oncoming staff.
          </p>
        </div>
        <ShiftHandoverForm 
          currentNurseId={currentNurseId} 
          nurses={nurses} 
          patients={admittedPatients} 
        />
      </div>
    </DashboardLayout>
  );
}
