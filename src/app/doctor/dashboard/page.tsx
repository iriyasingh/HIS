
import DashboardLayout from '@/components/dashboard/layout';
import { PatientList } from '@/components/dashboard/doctor/patient-list';
import { patients, users } from '@/lib/data';

// Assuming doctor with id 'user-1' is logged in for this prototype
const DOCTOR_ID = 'user-1';

export default function DoctorDashboardPage() {
  const doctor = users.find(u => u.id === DOCTOR_ID);
  const myPatients = patients.filter(p => p.assignedDoctorId === DOCTOR_ID);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <PatientList 
            patients={myPatients}
            title="My Patients"
            description="Manage your assigned patients and their medical records."
        />
      </div>
    </DashboardLayout>
  );
}
