import DashboardLayout from '@/components/dashboard/layout';
import { SummaryCards } from '@/components/dashboard/admin/summary-cards';
import { BedOccupancy } from '@/components/dashboard/admin/bed-occupancy';
import { AdmissionsTable } from '@/components/dashboard/admin/admissions-table';
import { AdmissionsChart } from '@/components/dashboard/admin/admissions-chart';
import { RevenueByDepartment } from '@/components/dashboard/admin/revenue-by-department';
import { StaffTable } from '@/components/dashboard/admin/staff-table';
import { BedManagementTable } from '@/components/dashboard/admin/bed-management-table';
import { patients, beds, users } from '@/lib/data';
import type { User } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminDashboardPage() {
  const admittedPatients = patients.filter(p => !p.dischargeDate);
  const staff = users.filter(u => u.role !== 'Patient') as User[];

  const revenueByDepartment = patients.reduce((acc, patient) => {
      const department = patient.department || 'Unassigned';
      if (!acc[department]) {
        acc[department] = 0;
      }
      acc[department] += patient.billingSummary.total;
      return acc;
  }, {} as Record<string, number>);

  const revenueData = Object.entries(revenueByDepartment).map(([department, totalRevenue]) => ({
      department,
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
        
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
            <TabsTrigger value="beds">Bed Management</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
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
          </TabsContent>
          <TabsContent value="revenue" className="mt-4">
             <RevenueByDepartment revenueData={revenueData} />
          </TabsContent>
          <TabsContent value="staff" className="mt-4">
            <StaffTable staff={staff} />
          </TabsContent>
          <TabsContent value="beds" className="mt-4">
            <BedManagementTable beds={beds} />
          </TabsContent>
        </Tabs>

      </div>
    </DashboardLayout>
  );
}
