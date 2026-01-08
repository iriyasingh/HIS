import type { User, Patient, Bed, UserRole } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Dr. Evelyn Reed', email: 'e.reed@medtrack.pro', role: 'Doctor', avatarUrl: 'https://picsum.photos/seed/avatar1/100/100' },
  { id: 'user-2', name: 'Alex Carter', email: 'a.carter@medtrack.pro', role: 'Admin', avatarUrl: 'https://picsum.photos/seed/avatar2/100/100' },
  { id: 'user-3', name: 'Chloe Bennett', email: 'c.bennett@medtrack.pro', role: 'Nurse', avatarUrl: 'https://picsum.photos/seed/avatar3/100/100' },
  { id: 'user-4', name: 'Liam Gallagher', email: 'liam.g@example.com', role: 'Patient', avatarUrl: 'https://picsum.photos/seed/avatar4/100/100' },
  { id: 'user-5', name: 'Samira Khan', email: 's.khan@medtrack.pro', role: 'Labs', avatarUrl: 'https://picsum.photos/seed/avatar5/100/100' },
  { id: 'user-6', name: 'Dr. Ben Stone', email: 'b.stone@medtrack.pro', role: 'Doctor', avatarUrl: 'https://picsum.photos/seed/avatar6/100/100' },
];

export const beds: Bed[] = [
  { id: 'bed-101', ward: 'ICU', floor: 1, status: 'occupied', patientId: 'patient-1' },
  { id: 'bed-102', ward: 'ICU', floor: 1, status: 'available' },
  { id: 'bed-103', ward: 'ICU', floor: 1, status: 'maintenance' },
  { id: 'bed-201', ward: 'General', floor: 2, status: 'occupied', patientId: 'patient-2' },
  { id: 'bed-202', ward: 'General', floor: 2, status: 'occupied', patientId: 'patient-3' },
  { id: 'bed-203', ward: 'General', floor: 2, status: 'available' },
  { id: 'bed-204', ward: 'General', floor: 2, status: 'available' },
  { id: 'bed-301', ward: 'Private', floor: 3, status: 'occupied', patientId: 'patient-4' },
  { id: 'bed-302', ward: 'Private', floor: 3, status: 'available' },
];

export const patients: Patient[] = [
  {
    id: 'patient-1',
    name: 'Liam Gallagher',
    age: 45,
    gender: 'Male',
    admissionDate: '2024-07-15',
    diagnosis: 'Acute Myocardial Infarction',
    treatmentPlan: 'Coronary angioplasty, medication management.',
    clinicalWriteUp: 'Patient presented with severe chest pain. ECG and cardiac markers confirmed AMI. Underwent successful angioplasty. Stable post-procedure.',
    assignedDoctorId: 'user-1',
    bedId: 'bed-101',
    medications: [
      { id: 'med-1', name: 'Aspirin', dosage: '81mg', frequency: 'Once daily', duration: 'Ongoing', status: 'given' },
      { id: 'med-2', name: 'Atorvastatin', dosage: '40mg', frequency: 'Once daily', duration: 'Ongoing', status: 'given' },
    ],
    labReports: [{ id: 'lab-1', patientId: 'patient-1', type: 'Blood Test', uploadedAt: '2024-07-15', fileUrl: '#' }],
    billingSummary: { total: 12500, paid: 10000, due: 2500 },
    insurance: { provider: 'MediCare Plus', policyNumber: 'PL98765' },
    avatarUrl: 'https://picsum.photos/seed/avatar4/100/100',
  },
  {
    id: 'patient-2',
    name: 'Sophia Chen',
    age: 62,
    gender: 'Female',
    admissionDate: '2024-07-18',
    diagnosis: 'Community-Acquired Pneumonia',
    treatmentPlan: 'Intravenous antibiotics, oxygen support.',
    clinicalWriteUp: 'Admitted with high fever, cough, and shortness of breath. Chest X-ray confirmed pneumonia. Started on IV antibiotics and responding well.',
    assignedDoctorId: 'user-6',
    bedId: 'bed-201',
    medications: [
      { id: 'med-3', name: 'Ceftriaxone', dosage: '1g', frequency: 'IV, twice daily', duration: '7 days', status: 'given' },
      { id: 'med-4', name: 'Paracetamol', dosage: '500mg', frequency: 'As needed for fever', duration: 'As needed', status: 'pending' },
    ],
    labReports: [{ id: 'lab-2', patientId: 'patient-2', type: 'X-Ray', uploadedAt: '2024-07-18', fileUrl: '#' }],
    billingSummary: { total: 4500, paid: 4500, due: 0 },
    insurance: { provider: 'HealthGuard', policyNumber: 'HG12345' },
    avatarUrl: 'https://picsum.photos/seed/p_avatar2/100/100',
  },
  {
    id: 'patient-3',
    name: 'Noah Patel',
    age: 28,
    gender: 'Male',
    admissionDate: '2024-07-20',
    dischargeDate: '2024-07-22',
    diagnosis: 'Appendicitis',
    treatmentPlan: 'Laparoscopic appendectomy.',
    clinicalWriteUp: 'Presented with classic signs of appendicitis. Confirmed via CT scan. Underwent uneventful surgery. Discharged with post-op instructions.',
    assignedDoctorId: 'user-1',
    bedId: 'bed-202',
    medications: [
      { id: 'med-5', name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed for pain', duration: '5 days', status: 'given' },
    ],
    labReports: [{ id: 'lab-3', patientId: 'patient-3', type: 'CT Scan', uploadedAt: '2024-07-20', fileUrl: '#' }],
    billingSummary: { total: 8200, paid: 8200, due: 0 },
    insurance: { provider: 'State Farm', policyNumber: 'SF55443' },
    avatarUrl: 'https://picsum.photos/seed/p_avatar3/100/100',
  },
  {
    id: 'patient-4',
    name: 'Isabella Rossi',
    age: 71,
    gender: 'Female',
    admissionDate: '2024-07-19',
    diagnosis: 'Exacerbation of COPD',
    treatmentPlan: 'Steroids, bronchodilators, and monitoring.',
    clinicalWriteUp: 'Patient with known COPD admitted due to increased breathlessness. Stabilized with nebulizers and corticosteroids.',
    assignedDoctorId: 'user-6',
    bedId: 'bed-301',
    medications: [
      { id: 'med-6', name: 'Prednisone', dosage: '40mg', frequency: 'Once daily', duration: '5 days', status: 'given' },
      { id: 'med-7', name: 'Albuterol', dosage: '2.5mg', frequency: 'Nebulizer, every 4-6 hours', duration: 'As needed', status: 'pending' },
    ],
    labReports: [],
    billingSummary: { total: 3200, paid: 1000, due: 2200 },
    insurance: { provider: 'UnitedHealth', policyNumber: 'UH99887' },
    avatarUrl: 'https://picsum.photos/seed/p_avatar4/100/100',
  },
];

export const getMockUser = (role: UserRole) => users.find(u => u.role === role);
export const getPatientById = (id: string) => patients.find(p => p.id === id);
export const getDoctorById = (id: string) => users.find(u => u.id === id && u.role === 'Doctor');
export const getBedById = (id: string) => beds.find(b => b.id === id);
