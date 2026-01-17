import DashboardLayout from '@/components/dashboard/layout';
import { patients } from '@/lib/data';
import { ClaimsOverview } from '@/components/dashboard/insurance/claims-overview';

export default function InsuranceDashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Claims Dashboard</h1>
          <p className="text-muted-foreground">
            Review and manage patient insurance claims.
          </p>
        </div>
        <ClaimsOverview patients={patients} />
      </div>
    </DashboardLayout>
  );
}
