
import DashboardLayout from '@/components/dashboard/layout';
import { PatientRegistrationForm } from '@/components/dashboard/admin/patient-registration-form';
import { users, beds, patients } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PatientListView } from '@/components/dashboard/registration/patient-list-view';
import { Users, BedDouble, UserPlus } from 'lucide-react';

export default function RegistrationDashboardPage() {
  const doctors = users.filter(u => u.role === 'Doctor');
  const availableBeds = beds.filter(b => b.status === 'available');

  const today = new Date().toISOString().split('T')[0];
  const patientsRegisteredToday = patients.filter(p => p.admissionDate === today).length;
  const totalPatients = patients.length;
  const availableBedsCount = beds.filter(b => b.status === 'available').length;

  const summaryData = [
    { title: "Registered Today", value: patientsRegisteredToday, icon: UserPlus },
    { title: "Total Patients", value: totalPatients, icon: Users },
    { title: "Available Beds", value: availableBedsCount, icon: BedDouble },
  ];

  return (
    <DashboardLayout>
      <div className="flex flex-1 flex-col gap-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Registration Dashboard</h1>
          <p className="text-muted-foreground">
            Register new patients and view recent activity.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
            {summaryData.map(item => (
                <Card key={item.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{item.value}</div>
                    </CardContent>
                </Card>
            ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
          <div className="lg:col-span-2">
            <PatientRegistrationForm doctors={doctors} availableBeds={availableBeds} />
          </div>
          <div className="lg:col-span-1">
            <PatientListView patients={patients} />
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
