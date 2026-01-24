'use server';

/**
 * @fileOverview This file defines a Genkit flow for simplifying medical text for patients.
 *
 * It includes the `summarizeForPatient` function, which takes a clinical write-up and
 * treatment plan, and returns an easy-to-understand, reassuring summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeForPatientInputSchema = z.object({
  clinicalWriteUp: z.string().describe('The detailed clinical notes from a doctor.'),
  treatmentPlan: z.string().describe('The proposed plan of treatment for the patient.'),
});

export type SummarizeForPatientInput = z.infer<typeof SummarizeForPatientInputSchema>;

const SummarizeForPatientOutputSchema = z.object({
  patientSummary: z.string().describe('The simplified, easy-to-understand summary for the patient.'),
});

export type SummarizeForPatientOutput = z.infer<typeof SummarizeForPatientOutputSchema>;

export async function summarizeForPatient(
  input: SummarizeForPatientInput
): Promise<SummarizeForPatientOutput> {
  return summarizeForPatientFlow(input);
}

const summarizeForPatientPrompt = ai.definePrompt({
  name: 'summarizeForPatientPrompt',
  input: {schema: SummarizeForPatientInputSchema},
  output: {schema: SummarizeForPatientOutputSchema},
  prompt: `You are a compassionate medical communicator. Your task is to translate complex medical information into a simple, reassuring, and easy-to-understand summary for a patient. Avoid scary jargon and focus on clarity and encouragement.

Here is the information from the doctor:

Clinical Write-up:
{{{clinicalWriteUp}}}

Treatment Plan:
{{{treatmentPlan}}}

Now, please generate a summary for the patient. Address them directly in the second person (e.g., "Your doctor has found..."). Explain what is happening, what the plan is, and what they can expect, all in simple and supportive terms. Structure your response as a single block of text.`,
});

const summarizeForPatientFlow = ai.defineFlow(
  {
    name: 'summarizeForPatientFlow',
    inputSchema: SummarizeForPatientInputSchema,
    outputSchema: SummarizeForPatientOutputSchema,
  },
  async input => {
    const {output} = await summarizeForPatientPrompt(input);
    return output!;
  }
);
