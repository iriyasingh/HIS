import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-for-patient.ts';
import '@/ai/flows/generate-discharge-summary.ts';
