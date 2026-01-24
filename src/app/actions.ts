'use server';

import {
  summarizeForPatient,
  type SummarizeForPatientInput,
} from '@/ai/flows/summarize-for-patient';
import { z } from 'zod';
import { patients } from '@/lib/data';
import { revalidatePath } from 'next/cache';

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
      revalidatePath(`/doctor/patients/${validatedFields.data.patientId}`);
      revalidatePath(`/patient/dashboard`);
      revalidatePath(`/nurse/dashboard/all-patients`);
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
