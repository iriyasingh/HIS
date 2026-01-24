import DashboardLayout from '@/components/dashboard/layout';
import { SummaryCards } from '@/components/dashboard/admin/summary-cards';
import { BedOccupancy } from '@/components/dashboard/admin/bed-occupancy';
import { AdmissionsTable } from '@/components/dashboard/admin/admissions-table';
import { AdmissionsChart } from '@/components/dashboard/admin/admissions-chart';
import { patients, beds, users } from '@/lib/data';
import { Card } from '@/components/ui/card';
import { RevenueByDepartment } from '@/components/dashboard/admin/revenue-by-department';
import type { Bed } from '@/lib/types';

export default function AdminDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);

  const revenueByWard = beds.reduce((acc, bed) => {
    if (!acc[bed.ward]) {
      acc[bed.ward] = 0;
    }
    return acc;
  }, {} as Record<Bed['ward'], number>);

  patients.forEach(patient => {
    if (patient.bedId) {
      const bed = beds.find(b => b.id === patient.bedId);
      if (bed && revenueByWard.hasOwnProperty(bed.ward)) {
        revenueByWard[bed.ward] += patient.billingSummary.total;
      }
    }
  });

  const revenueData = Object.entries(revenueByWard).map(([ward, totalRevenue]) => ({
    ward,
    totalRevenue,
  }));
  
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
        <div className="grid grid-cols-1">
            <RevenueByDepartment revenueData={revenueData} />
        </div>
      </div>
    </DashboardLayout>
  );
}
