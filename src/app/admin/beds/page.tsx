import DashboardLayout from '@/components/dashboard/layout';
import { beds } from '@/lib/data';
import { BedManagementTable } from '@/components/dashboard/admin/bed-management-table';

export default function BedManagementPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Bed Management</h1>
          <p className="text-muted-foreground">
            View and manage all hospital beds.
          </p>
        </div>
        <BedManagementTable beds={beds} />
      </div>
    </DashboardLayout>
  );
}
