export type UserRole = 'Admin' | 'Doctor' | 'Nurse' | 'Patient' | 'Labs' | 'Insurance' | 'Pharmacy' | 'Registration';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
}

export interface Bed {
  id: string;
  ward: 'ICU' | 'General' | 'Private' | 'Maternity';
  floor: number;
  status: 'available' | 'occupied' | 'maintenance';
  patientId?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  status: 'given' | 'not_given' | 'pending';
  dispenseStatus?: 'pending' | 'dispensed' | 'cancelled';
  givenAt?: string;
  notes?: string;
}

export interface LabReport {
  id: string;
  patientId: string;
  type: 'Blood Test' | 'CT Scan' | 'MRI' | 'X-Ray';
  uploadedAt: string;
  fileUrl: string;
}

export interface ClinicalNote {
  id: string;
  authorId: string;
  content: string;
  createdAt: string;
}

export interface LabOrder {
  id: string;
  testName: string;
  status: 'ordered' | 'sample_collected' | 'in_progress' | 'results_ready' | 'approved';
  orderTimestamp: string;
  orderedBy: string; // userId
  resultValue?: string;
}

export interface RadiologyOrder {
  id:string;
  testName: string;
  modality: 'X-Ray' | 'CT' | 'MRI' | 'Ultrasound';
  status: 'ordered' | 'scheduled' | 'completed' | 'report_ready';
  orderTimestamp: string;
  orderedBy: string; // userId
  reportUrl?: string;
}

export interface VitalSign {
  id: string;
  timestamp: string;
  temperature: number;
  heartRate: number;
  bloodPressure: string;
  respiratoryRate: number;
  oxygenSaturation: number;
  recordedBy: string; // userId
}

export interface Patient {
  id: string;
  name: string;
  email?: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  aadhaarNumber?: string;
  admissionDate: string;
  dischargeDate?: string;
  diagnosis: string;
  department: string;
  treatmentPlan: string;
  clinicalWriteUp: string;
  assignedDoctorId: string;
  bedId?: string;
  medications: Medication[];
  labReports: LabReport[];
  notes: ClinicalNote[];
  labOrders: LabOrder[];
  radiologyOrders: RadiologyOrder[];
  vitals: VitalSign[];
  billingSummary: {
    total: number;
    paid: number;
    due: number;
  };
  insurance: {
    provider: string;
    policyNumber: string;
    planName: string;
    groupNumber: string;
    isVerified: boolean;
  };
  avatarUrl: string;
  dischargeSummary?: string;
  clinicalInfoLastUpdated?: string;
  dischargeSummaryLastUpdated?: string;
}

export interface PharmacyInventoryItem {
  id: string;
  medicationName: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  supplier: string;
}

export interface ShiftHandoverPatientNote {
  patientId: string;
  note: string;
}

export interface ShiftHandover {
  id: string;
  timestamp: string;
  fromNurseId: string;
  toNurseId: string;
  ward: string;
  patientNotes: ShiftHandoverPatientNote[];
}
