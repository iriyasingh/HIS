import DashboardLayout from '@/components/dashboard/layout';
import { PatientRegistrationForm } from '@/components/dashboard/admin/patient-registration-form';
import { users, beds, patients } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PatientListView } from '@/components/dashboard/registration/patient-list-view';

export default function RegistrationDashboardPage() {
  const doctors = users.filter(u => u.role === 'Doctor');
  const availableBeds = beds.filter(b => b.status === 'available');

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Patient Registration</h1>
          <p className="text-muted-foreground">
            Register a new patient in the Drishya360 system.
          </p>
        </div>
        <PatientRegistrationForm doctors={doctors} availableBeds={availableBeds} />

        <Card>
            <CardHeader>
                <CardTitle>All Patients</CardTitle>
                <CardDescription>A list of all patients currently in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                <PatientListView patients={patients} />
            </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}
