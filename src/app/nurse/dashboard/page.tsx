import DashboardLayout from '@/components/dashboard/layout';
import { patients, users } from '@/lib/data';
import { SummaryCards } from '@/components/dashboard/admin/summary-cards';
import { DashboardNotifications } from '@/components/dashboard/dashboard-notifications';

export default function NurseDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Nurse Dashboard</h1>
          <p className="text-muted-foreground">
            An overview of your current responsibilities and patient load.
          </p>
        </div>
        <DashboardNotifications />
         <SummaryCards 
          totalPatients={patients.length} 
          admittedPatients={admittedPatients.length}
          doctors={users.filter(u => u.role === 'Doctor').length}
          nurses={users.filter(u => u.role === 'Nurse').length}
        />
      </div>
    </DashboardLayout>
  );
}
