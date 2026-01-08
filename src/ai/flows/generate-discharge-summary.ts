'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating patient discharge summaries.
 *
 * It includes the `generateDischargeSummary` function, which takes patient data as input and
 * returns a comprehensive discharge summary.
 *
 * @fileOverview A discharge summary generation AI agent.
 *
 * - generateDischargeSummary - A function that handles the generation of the discharge summary.
 * - GenerateDischargeSummaryInput - The input type for the generateDischargeSummary function.
 * - GenerateDischargeSummaryOutput - The return type for the generateDischargeSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDischargeSummaryInputSchema = z.object({
  patientId: z.string().describe('The unique identifier for the patient.'),
  patientName: z.string().describe('The name of the patient.'),
  admissionDate: z.string().describe('The date the patient was admitted.'),
  dischargeDate: z.string().describe('The date the patient was discharged.'),
  diagnosis: z.string().describe('The primary diagnosis of the patient.'),
  treatmentSummary: z.string().describe('A summary of the treatment provided to the patient.'),
  medications: z.string().describe('A list of medications prescribed to the patient.'),
  followUpInstructions: z.string().describe('Instructions for follow-up care.'),
  additionalNotes: z.string().optional().describe('Any additional notes or information.'),
});

export type GenerateDischargeSummaryInput = z.infer<typeof GenerateDischargeSummaryInputSchema>;

const GenerateDischargeSummaryOutputSchema = z.object({
  dischargeSummary: z.string().describe('The generated discharge summary.'),
});

export type GenerateDischargeSummaryOutput = z.infer<typeof GenerateDischargeSummaryOutputSchema>;

export async function generateDischargeSummary(
  input: GenerateDischargeSummaryInput
): Promise<GenerateDischargeSummaryOutput> {
  return generateDischargeSummaryFlow(input);
}

const generateDischargeSummaryPrompt = ai.definePrompt({
  name: 'generateDischargeSummaryPrompt',
  input: {schema: GenerateDischargeSummaryInputSchema},
  output: {schema: GenerateDischargeSummaryOutputSchema},
  prompt: `You are an expert medical summarizer. Generate a comprehensive discharge summary for a patient based on the following information:

Patient ID: {{{patientId}}}
Patient Name: {{{patientName}}}
Admission Date: {{{admissionDate}}}
Discharge Date: {{{dischargeDate}}}
Diagnosis: {{{diagnosis}}}
Treatment Summary: {{{treatmentSummary}}}
Medications: {{{medications}}}
Follow-Up Instructions: {{{followUpInstructions}}}
Additional Notes: {{{additionalNotes}}}

Please provide a detailed and easy-to-understand summary that the patient can use for their records and follow-up care.`,
});

const generateDischargeSummaryFlow = ai.defineFlow(
  {
    name: 'generateDischargeSummaryFlow',
    inputSchema: GenerateDischargeSummaryInputSchema,
    outputSchema: GenerateDischargeSummaryOutputSchema,
  },
  async input => {
    const {output} = await generateDischargeSummaryPrompt(input);
    return output!;
  }
);
