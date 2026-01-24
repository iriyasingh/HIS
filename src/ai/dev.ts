import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-for-patient.ts';
import '@/ai/flows/generate-discharge-summary.ts';
import '@/ai/flows/summarize-report-for-patient.ts';
