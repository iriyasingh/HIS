'use server';

import {
  generateDischargeSummary,
  type GenerateDischargeSummaryInput,
} from '@/ai/flows/generate-discharge-summary';
import { z } from 'zod';
import { patients } from '@/lib/data';

const actionSchema = z.object({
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

type State = {
  message?: string | null;
  summary?: string | null;
  errors?: {
    [key: string]: string[] | undefined;
  } | null,
}

export async function handleGenerateSummary(prevState: State, formData: FormData) : Promise<State> {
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

  const validatedFields = actionSchema.safeParse(inputData);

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
