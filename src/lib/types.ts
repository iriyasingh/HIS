export type UserRole = 'Admin' | 'Doctor' | 'Nurse' | 'Patient' | 'Labs' | 'Insurance' | 'Pharmacy';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
}

export interface Bed {
  id: string;
  ward: 'ICU' | 'General' | 'Private';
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

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  admissionDate: string;
  dischargeDate?: string;
  diagnosis: string;
  treatmentPlan: string;
  clinicalWriteUp: string;
  assignedDoctorId: string;
  bedId?: string;
  medications: Medication[];
  labReports: LabReport[];
  notes: ClinicalNote[];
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
}

export interface PharmacyInventoryItem {
  id: string;
  medicationName: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  quantity: number;
  supplier: string;
}
