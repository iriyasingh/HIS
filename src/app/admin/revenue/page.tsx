import DashboardLayout from '@/components/dashboard/layout';
import { patients, beds } from '@/lib/data';
import { RevenueByDepartment } from '@/components/dashboard/admin/revenue-by-department';
import type { Bed } from '@/lib/types';

export default function RevenueManagementPage() {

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
            <h1 className="font-headline text-3xl font-bold tracking-tight">Revenue Management</h1>
            <p className="text-muted-foreground">
                An overview of the hospital's revenue by department.
            </p>
            </div>
            <div className="grid grid-cols-1">
                <RevenueByDepartment revenueData={revenueData} />
            </div>
        </div>
        </DashboardLayout>
    );
}
