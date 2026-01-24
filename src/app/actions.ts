'use server';

import {
  summarizeForPatient,
  type SummarizeForPatientInput,
} from '@/ai/flows/summarize-for-patient';
import { z } from 'zod';
import { patients, beds, shiftHandovers, users } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Patient, ShiftHandover, User } from '@/lib/types';
import { generateDischargeSummary, GenerateDischargeSummaryInput } from '@/ai/flows/generate-discharge-summary';
import { summarizeReportForPatient, type SummarizeReportInput } from '@/ai/flows/summarize-report-for-patient';

const dischargeSummarySchema = z.object({
  patientId: z.string(),
  dischargeSummary: z.string().min(1, 'Discharge summary cannot be empty.'),
});

type DischargeSummaryState = {
  message?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleUpdateDischargeSummary(prevState: DischargeSummaryState, formData: FormData) : Promise<DischargeSummaryState> {
  const validatedFields = dischargeSummarySchema.safeParse({
    patientId: formData.get('patientId'),
    dischargeSummary: formData.get('dischargeSummary'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid data.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const patientToUpdate = patients.find(p => p.id === validatedFields.data.patientId);
    if (patientToUpdate) {
      patientToUpdate.dischargeSummary = validatedFields.data.dischargeSummary;
      patientToUpdate.dischargeSummaryLastUpdated = new Date().toISOString();
      revalidatePath(`/doctor/patients/${validatedFields.data.patientId}`);
      revalidatePath(`/patient/dashboard`);
      revalidatePath('/nurse/dashboard/all-patients');
    } else {
      return { message: 'Patient not found.' };
    }
    
    return { message: 'Discharge summary updated successfully.' };
  } catch (error) {
    console.error(error);
    return {
      message: 'An error occurred while updating summary.',
    };
  }
}

const generateSummarySchema = z.object({
  patientId: z.string(),
  patientName: z.string(),
  admissionDate: z.string(),
  dischargeDate: z.string(),
  diagnosis: z.string(),
  treatmentSummary: z.string(),
  medications: z.string(),
  followUpInstructions: z.string().optional(),
});

type GenerateSummaryState = {
  message?: string | null;
  summary?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleGenerateSummary(prevState: GenerateSummaryState, formData: FormData): Promise<GenerateSummaryState> {
  const validatedFields = generateSummarySchema.safeParse({
    patientId: formData.get('patientId'),
    patientName: formData.get('patientName'),
    admissionDate: formData.get('admissionDate'),
    dischargeDate: formData.get('dischargeDate'),
    diagnosis: formData.get('diagnosis'),
    treatmentSummary: formData.get('treatmentSummary'),
    medications: formData.get('medications'),
    followUpInstructions: formData.get('followUpInstructions'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid data provided.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  try {
    const result = await generateDischargeSummary(validatedFields.data as GenerateDischargeSummaryInput);
    return {
      message: 'Summary generated successfully.',
      summary: result.dischargeSummary,
      errors: null,
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'An error occurred while generating the summary.',
      summary: null,
      errors: null,
    };
  }
}

const patientSummarySchema = z.object({
  clinicalWriteUp: z.string(),
  treatmentPlan: z.string(),
});

type PatientSummaryState = {
  message?: string | null;
  patientSummary?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleGeneratePatientSummary(prevState: PatientSummaryState, formData: FormData) : Promise<PatientSummaryState> {
  const inputData = {
    clinicalWriteUp: formData.get('clinicalWriteUp'),
    treatmentPlan: formData.get('treatmentPlan'),
  };

  const validatedFields = patientSummarySchema.safeParse(inputData);

  if (!validatedFields.success) {
    return {
      message: 'Invalid data.',
      errors: validatedFields.error.flatten().fieldErrors,
      patientSummary: null,
    };
  }

  try {
    const result = await summarizeForPatient(validatedFields.data as SummarizeForPatientInput);
    return {
      message: 'Summary generated.',
      patientSummary: result.patientSummary,
      errors: null,
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'An error occurred while generating the summary.',
      patientSummary: null,
      errors: null,
    };
  }
}

const summarizeReportSchema = z.object({
  reportUrl: z.string().url(),
});

type SummarizeReportState = {
  message?: string | null;
  summary?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleSummarizeReport(prevState: SummarizeReportState, formData: FormData): Promise<SummarizeReportState> {
  const validatedFields = summarizeReportSchema.safeParse({
    reportUrl: formData.get('reportUrl'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid report URL.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const response = await fetch(validatedFields.data.reportUrl);
    if (!response.ok) {
      return { message: 'Failed to fetch the report image.' };
    }
    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const imageBase64 = Buffer.from(imageBuffer).toString('base64');
    const reportDataUri = `data:${contentType};base64,${imageBase64}`;

    const result = await summarizeReportForPatient({ reportDataUri });
    return {
      message: 'Summary generated successfully.',
      summary: result.reportSummary,
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'An error occurred while generating the summary.',
    };
  }
}

const clinicalInfoSchema = z.object({
  patientId: z.string(),
  clinicalWriteUp: z.string().min(1, 'Clinical write-up cannot be empty.'),
  treatmentPlan: z.string().min(1, 'Treatment plan cannot be empty.'),
});

type ClinicalInfoState = {
  message?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleUpdateClinicalInfoAction(prevState: ClinicalInfoState, formData: FormData) : Promise<ClinicalInfoState> {
  const inputData = {
    patientId: formData.get('patientId'),
    clinicalWriteUp: formData.get('clinicalWriteUp'),
    treatmentPlan: formData.get('treatmentPlan'),
  };

  const validatedFields = clinicalInfoSchema.safeParse(inputData);

  if (!validatedFields.success) {
    return {
      message: 'Invalid data.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const masterPatientRecord = patients.find(p => p.id === validatedFields.data.patientId);
    if (masterPatientRecord) {
      masterPatientRecord.clinicalWriteUp = validatedFields.data.clinicalWriteUp;
      masterPatientRecord.treatmentPlan = validatedFields.data.treatmentPlan;
      masterPatientRecord.clinicalInfoLastUpdated = new Date().toISOString();
      revalidatePath(`/doctor/patients/${validatedFields.data.patientId}`);
      revalidatePath(`/patient/dashboard`);
      revalidatePath('/nurse/dashboard/all-patients');
    } else {
       return { message: 'Patient not found.' };
    }
    
    return { message: 'Clinical info updated successfully.' };
  } catch (error) {
    console.error(error);
    return {
      message: 'An error occurred while updating.',
    };
  }
}

const registerPatientSchema = z.object({
  uhid: z.string().min(1, 'Patient ID is required.'),
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Please enter a valid email.'),
  age: z.coerce.number().min(0, 'Age must be a positive number.'),
  gender: z.enum(['Male', 'Female', 'Other']),
  aadhaarNumber: z.string().optional(),
  diagnosis: z.string().min(1, 'Initial diagnosis is required.'),
  assignedDoctorId: z.string().min(1, 'A doctor must be assigned.'),
  bedId: z.string().optional(),
});

type RegisterPatientState = {
  message?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
  success?: boolean;
  newPatientId?: string;
}

export async function handleRegisterPatient(prevState: RegisterPatientState, formData: FormData): Promise<RegisterPatientState> {
  const validatedFields = registerPatientSchema.safeParse({
    uhid: formData.get('uhid'),
    name: formData.get('name'),
    email: formData.get('email'),
    age: formData.get('age'),
    gender: formData.get('gender'),
    aadhaarNumber: formData.get('aadhaarNumber'),
    diagnosis: formData.get('diagnosis'),
    assignedDoctorId: formData.get('assignedDoctorId'),
    bedId: formData.get('bedId'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid data provided.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const { uhid, name, age, gender, aadhaarNumber, diagnosis, assignedDoctorId, bedId, email } = validatedFields.data;

    if (patients.some(p => p.id === uhid)) {
      return {
        message: 'A patient with this ID already exists.',
        errors: { uhid: ['This Patient ID is already in use.'] }
      }
    }

    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return {
            message: 'This email address is already in use.',
            errors: { email: ['This email is already associated with an account.'] }
        }
    }

    const newPatientId = uhid;

    const newPatient: Patient = {
      id: newPatientId,
      name,
      email,
      age,
      gender,
      aadhaarNumber: aadhaarNumber || undefined,
      diagnosis,
      assignedDoctorId,
      bedId: bedId || undefined,
      admissionDate: new Date().toISOString().split('T')[0],
      treatmentPlan: 'To be determined by attending physician.',
      clinicalWriteUp: 'Patient newly registered. Awaiting initial assessment by doctor.',
      medications: [],
      labReports: [],
      notes: [],
      labOrders: [],
      radiologyOrders: [],
      vitals: [],
      billingSummary: { total: 0, paid: 0, due: 0 },
      insurance: { provider: 'N/A', policyNumber: 'N/A', planName: 'N/A', groupNumber: 'N/A', isVerified: false },
      avatarUrl: `https://picsum.photos/seed/${newPatientId}/100/100`,
      department: 'General Medicine', // Default department
    };

    patients.push(newPatient);

    const newPatientUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        role: 'Patient',
        avatarUrl: `https://picsum.photos/seed/${newPatientId}/100/100`,
    };
    users.push(newPatientUser);

    if (bedId) {
      const bed = beds.find(b => b.id === bedId);
      if (bed) {
        bed.status = 'occupied';
        bed.patientId = newPatientId;
      }
    }

    revalidatePath('/admin/dashboard');
    revalidatePath('/admin/beds');
    revalidatePath('/doctor/dashboard');
    revalidatePath('/doctor/all-patients');
    revalidatePath(`/doctor/patients/${newPatientId}`);
    revalidatePath('/nurse/dashboard');
    revalidatePath('/nurse/dashboard/all-patients');
    revalidatePath('/registration/dashboard');
    revalidatePath('/registration/beds');
    revalidatePath('/login');

    return { message: 'Patient registered successfully.', success: true, errors: null, newPatientId };
  } catch (error) {
    console.error(error);
    return {
      message: 'An unexpected error occurred during registration.',
      errors: null,
    };
  }
}

const shiftHandoverSchema = z.object({
  fromNurseId: z.string(),
  toNurseId: z.string().min(1, 'You must select a nurse to handover to.'),
  ward: z.string().min(1, 'You must select a ward.'),
  patientNotes: z.array(z.object({
    patientId: z.string(),
    note: z.string().optional(),
  }))
});


type ShiftHandoverState = {
  message?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
  success?: boolean;
}

export async function handleShiftHandover(prevState: ShiftHandoverState, formData: FormData): Promise<ShiftHandoverState> {

  // Manually construct the object for validation because FormData is flat
  const patientNotes: {patientId: string, note?: string}[] = [];
  const noteEntries = Array.from(formData.entries());

  const patientIdRegex = /patientNotes\[(\d+)\]\[patientId\]/;
  const noteRegex = /patientNotes\[(\d+)\]\[note\]/;
  
  const notesMap = new Map<string, { patientId?: string, note?: string }>();

  for (const [key, value] of noteEntries) {
    const patientIdMatch = key.match(patientIdRegex);
    if (patientIdMatch) {
      const index = patientIdMatch[1];
      if (!notesMap.has(index)) notesMap.set(index, {});
      notesMap.get(index)!.patientId = value as string;
    }

    const noteMatch = key.match(noteRegex);
    if (noteMatch) {
      const index = noteMatch[1];
      if (!notesMap.has(index)) notesMap.set(index, {});
      notesMap.get(index)!.note = value as string;
    }
  }

  notesMap.forEach(item => {
    if (item.patientId) {
      patientNotes.push({ patientId: item.patientId, note: item.note || '' });
    }
  });

  const validatedFields = shiftHandoverSchema.safeParse({
    fromNurseId: formData.get('fromNurseId'),
    toNurseId: formData.get('toNurseId'),
    ward: formData.get('ward'),
    patientNotes: patientNotes.filter(n => n.note), // only include notes that have content
  });
  
  if (!validatedFields.success) {
    return {
      message: 'Invalid data provided.',
      errors: validatedFields.error.flatten().fieldErrors,
      success: false,
    };
  }
  
  try {
    const { fromNurseId, toNurseId, ward, patientNotes: notes } = validatedFields.data;

    const newHandover: ShiftHandover = {
      id: `ho-${Date.now()}`,
      timestamp: new Date().toISOString(),
      fromNurseId,
      toNurseId,
      ward,
      patientNotes: notes,
    };

    shiftHandovers.push(newHandover);

    // If we had a page to view handovers, we would revalidate it here.
    // e.g. revalidatePath('/nurse/shift-handovers');
    revalidatePath('/nurse/dashboard');


    return { message: 'Shift handover log created successfully.', success: true, errors: null };
  } catch (error) {
    console.error(error);
    return {
      message: 'An unexpected error occurred during handover.',
      errors: null,
      success: false,
    };
  }
}
