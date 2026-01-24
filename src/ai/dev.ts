import { config } from 'dotenv';
config();

import '@/ai/flows/generate-discharge-summary.ts';
import '@/ai/flows/summarize-for-patient.ts';
