'use server';

/**
 * @fileOverview This file defines a Genkit flow for simplifying a medical report for a patient.
 *
 * It includes the `summarizeReportForPatient` function, which takes a report image as a data URI
 * and returns an easy-to-understand, reassuring summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeReportInputSchema = z.object({
  reportDataUri: z
    .string()
    .describe(
      "A medical report image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type SummarizeReportInput = z.infer<typeof SummarizeReportInputSchema>;

const SummarizeReportOutputSchema = z.object({
  reportSummary: z
    .string()
    .describe(
      'The simplified, easy-to-understand summary of the report for the patient.'
    ),
});

export type SummarizeReportOutput = z.infer<typeof SummarizeReportOutputSchema>;

export async function summarizeReportForPatient(
  input: SummarizeReportInput
): Promise<SummarizeReportOutput> {
  return summarizeReportFlow(input);
}

const summarizeReportPrompt = ai.definePrompt({
  name: 'summarizeReportPrompt',
  input: {schema: SummarizeReportInputSchema},
  output: {schema: SummarizeReportOutputSchema},
  prompt: `You are a compassionate medical communicator. Your task is to translate a complex medical report into a simple, reassuring, and easy-to-understand summary for a patient. Avoid scary jargon and focus on clarity and encouragement.

Here is the medical report:
{{media url=reportDataUri}}

Now, please generate a summary of this report for the patient. Address them directly in the second person (e.g., "This report shows..."). Explain what the findings are in simple and supportive terms. Structure your response as a single block of text.`,
});

const summarizeReportFlow = ai.defineFlow(
  {
    name: 'summarizeReportFlow',
    inputSchema: SummarizeReportInputSchema,
    outputSchema: SummarizeReportOutputSchema,
  },
  async input => {
    const {output} = await summarizeReportPrompt(input);
    return output!;
  }
);
