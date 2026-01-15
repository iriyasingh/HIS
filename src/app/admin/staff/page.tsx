import DashboardLayout from '@/components/dashboard/layout';
import { users } from '@/lib/data';
import { StaffTable } from '@/components/dashboard/admin/staff-table';
import type { User } from '@/lib/types';

export default function StaffManagementPage() {
  const staff = users.filter(u => u.role !== 'Patient') as User[];
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground">
            View and manage all hospital staff members.
          </p>
        </div>
        <StaffTable staff={staff} />
      </div>
    </DashboardLayout>
  );
}
