import DashboardLayout from '@/components/dashboard/layout';
import { patients } from '@/lib/data';
import { RevenueByDepartment } from '@/components/dashboard/admin/revenue-by-department';

export default function RevenueManagementPage() {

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
