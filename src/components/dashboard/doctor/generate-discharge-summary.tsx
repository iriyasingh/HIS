'use client';
import React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { Wand2, Loader2, FileText, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { Patient } from '@/lib/types';
import { handleGenerateSummary } from '@/app/actions';

const initialState = {
  message: null,
  summary: null,
  errors: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Wand2 className="mr-2 h-4 w-4" />
      )}
      Generate Summary
    </Button>
  );
}

export function GenerateDischargeSummary({ patient }: { patient: Patient }) {
  const [state, formAction] = useFormState(handleGenerateSummary, initialState);

  const medicationsString = patient.medications.map(m => `${m.name} ${m.dosage} ${m.frequency}`).join(', ');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generate Discharge Summary</CardTitle>
        <CardDescription>Use AI to generate a comprehensive discharge summary for the patient. Review and edit before finalizing.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="patientId" value={patient.id} />
          <input type="hidden" name="patientName" value={patient.name} />
          <input type="hidden" name="admissionDate" value={patient.admissionDate} />
          <input type="hidden" name="dischargeDate" value={patient.dischargeDate || new Date().toISOString().split('T')[0]} />
          <input type="hidden" name="diagnosis" value={patient.diagnosis} />
          <input type="hidden" name="treatmentSummary" value={patient.treatmentPlan} />
          <input type="hidden" name="medications" value={medicationsString} />
          
          <Textarea 
            name="followUpInstructions" 
            placeholder="Add any specific follow-up instructions here (e.g., 'Follow up with cardiologist in 2 weeks.')..."
            rows={4}
          />
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
             <SubmitButton />
             {state.message && <p className="text-sm text-muted-foreground">{state.message}</p>}
          </div>
        </form>

        {state.summary && (
          <div className="mt-6 border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-headline text-lg font-semibold flex items-center">
                <FileText className="mr-2 text-primary" /> Generated Summary
              </h3>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
            <Textarea
              readOnly
              value={state.summary}
              className="min-h-[300px] bg-secondary"
              rows={15}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
