'use server';

import {
  generateDischargeSummary,
  type GenerateDischargeSummaryInput,
} from '@/ai/flows/generate-discharge-summary';
import {
  summarizeForPatient,
  type SummarizeForPatientInput,
} from '@/ai/flows/summarize-for-patient';
import { z } from 'zod';
import { patients } from '@/lib/data';

const dischargeActionSchema = z.object({
  patientId: z.string(),
  patientName: z.string(),
  admissionDate: z.string(),
  dischargeDate: z.string(),
  diagnosis: z.string(),
  treatmentSummary: z.string(),
  medications: z.string(),
  followUpInstructions: z.string(),
  additionalNotes: z.string().optional(),
});

type DischargeState = {
  message?: string | null;
  summary?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleGenerateSummary(prevState: DischargeState, formData: FormData) : Promise<DischargeState> {
  const inputData = {
    patientId: formData.get('patientId'),
    patientName: formData.get('patientName'),
    admissionDate: formData.get('admissionDate'),
    dischargeDate: formData.get('dischargeDate'),
    diagnosis: formData.get('diagnosis'),
    treatmentSummary: formData.get('treatmentSummary'),
    medications: formData.get('medications'),
    followUpInstructions: formData.get('followUpInstructions'),
    additionalNotes: formData.get('additionalNotes'),
  };

  const validatedFields = dischargeActionSchema.safeParse(inputData);

  if (!validatedFields.success) {
    return {
      message: 'Invalid form data.',
      errors: validatedFields.error.flatten().fieldErrors,
      summary: null,
    };
  }
  
  try {
    const result = await generateDischargeSummary(validatedFields.data as GenerateDischargeSummaryInput);
    
    // Find the patient in the mock data and update their summary
    const patientToUpdate = patients.find(p => p.id === validatedFields.data.patientId);
    if (patientToUpdate) {
      patientToUpdate.dischargeSummary = result.dischargeSummary;
    }

    return {
      message: 'Summary generated successfully.',
      summary: result.dischargeSummary,
      errors: null,
    };
  } catch (error) {
    console.error(error);
    return {
      message: 'An unexpected error occurred while generating the summary.',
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
