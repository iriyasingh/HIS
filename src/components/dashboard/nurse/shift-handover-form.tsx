'use client';

import * as React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { handleShiftHandover } from '@/app/actions';
import type { User, Patient } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

const initialState = {
  message: null,
  errors: null,
  success: false,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Complete Handover
    </Button>
  );
}

export function ShiftHandoverForm({ currentNurseId, nurses, patients }: { currentNurseId: string, nurses: User[], patients: Patient[] }) {
  const [state, formAction] = useFormState(handleShiftHandover, initialState);
  const { toast } = useToast();
  const router = useRouter();
  
  const otherNurses = nurses.filter(n => n.id !== currentNurseId);

  React.useEffect(() => {
    if (state.success) {
      toast({
        title: 'Handover Complete',
        description: state.message,
      });
      router.push('/nurse/dashboard');
    } else if (state.message) {
      toast({
        variant: 'destructive',
        title: 'Handover Failed',
        description: state.message,
      });
    }
  }, [state, toast, router]);

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Create Handover Log</CardTitle>
        <CardDescription>Select the oncoming nurse and provide updates for each patient.</CardDescription>
      </CardHeader>
      <form action={formAction}>
        <input type="hidden" name="fromNurseId" value={currentNurseId} />
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="toNurseId">Handover To</Label>
              <Select name="toNurseId" required>
                <SelectTrigger id="toNurseId">
                  <SelectValue placeholder="Select a nurse..." />
                </SelectTrigger>
                <SelectContent>
                  {otherNurses.map(nurse => (
                    <SelectItem key={nurse.id} value={nurse.id}>{nurse.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {state.errors?.toNurseId && <p className="text-sm text-destructive">{state.errors.toNurseId[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="ward">Ward</Label>
               <Select name="ward" required>
                <SelectTrigger id="ward">
                  <SelectValue placeholder="Select a ward..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Wards</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                  <SelectItem value="Private">Private</SelectItem>
                  <SelectItem value="Maternity">Maternity</SelectItem>
                </SelectContent>
              </Select>
              {state.errors?.ward && <p className="text-sm text-destructive">{state.errors.ward[0]}</p>}
            </div>
          </div>
          
          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-lg font-medium">Patient Notes</h3>
            <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
              {patients.map((patient, index) => (
                <div key={patient.id} className="space-y-2">
                  <input type="hidden" name={`patientNotes[${index}][patientId]`} value={patient.id} />
                  <Label htmlFor={`note-${patient.id}`}>Note for {patient.name} (ID: {patient.id})</Label>
                  <Textarea
                    id={`note-${patient.id}`}
                    name={`patientNotes[${index}][note]`}
                    placeholder={`Any specific updates for ${patient.name}?`}
                    rows={2}
                  />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
