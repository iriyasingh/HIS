import DashboardLayout from '@/components/dashboard/layout';
import { SummaryCards } from '@/components/dashboard/admin/summary-cards';
import { BedOccupancy } from '@/components/dashboard/admin/bed-occupancy';
import { AdmissionsTable } from '@/components/dashboard/admin/admissions-table';
import { AdmissionsChart } from '@/components/dashboard/admin/admissions-chart';
import { patients, beds, users } from '@/lib/data';
import { Card } from '@/components/ui/card';
import type { Bed } from '@/lib/types';

export default function AdminDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            A complete overview of Drishya360 hospital status.
          </p>
        </div>
        
        <SummaryCards 
          totalPatients={patients.length} 
          admittedPatients={admittedPatients.length}
          doctors={users.filter(u => u.role === 'Doctor').length}
          nurses={users.filter(u => u.role === 'Nurse').length}
        />
        
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AdmissionsTable patients={admittedPatients} />
          </div>
          <div className="lg:col-span-1 grid gap-8">
            <Card>
              <BedOccupancy beds={beds} />
            </Card>
            <AdmissionsChart />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
