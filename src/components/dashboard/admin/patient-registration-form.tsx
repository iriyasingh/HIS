'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { handleRegisterPatient } from '@/app/actions';
import type { User, Bed } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const initialState = {
  message: null,
  errors: null,
  success: false,
  newPatientId: undefined,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Register Patient
    </Button>
  );
}

export function PatientRegistrationForm({ doctors, availableBeds }: { doctors: User[], availableBeds: Bed[] }) {
  const [state, formAction] = React.useActionState(handleRegisterPatient, initialState);
  const { toast } = useToast();
  const router = useRouter();

  React.useEffect(() => {
    if (state?.success && state.newPatientId) {
      toast({
        title: 'Registration Successful',
        description: `${state.message} You will be redirected to the list of all patients.`,
      });
      router.push(`/doctor/all-patients`);
    } else if (state?.message && (state.errors || !state.success)) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: state.message,
      });
    }
  }, [state, toast, router]);

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>New Patient Details</CardTitle>
        <CardDescription>All fields are required unless marked optional.</CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="uhid">Patient ID (UHID)</Label>
              <Input id="uhid" name="uhid" placeholder="e.g., P123456789" required />
              {state.errors?.uhid && <p className="text-sm text-destructive">{state.errors.uhid[0]}</p>}
            </div>
             <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" name="name" placeholder="John Doe" required />
              {state.errors?.name && <p className="text-sm text-destructive">{state.errors.name[0]}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Login Email Address</Label>
            <Input id="email" name="email" type="email" placeholder="patient@example.com" required />
            {state.errors?.email && <p className="text-sm text-destructive">{state.errors.email[0]}</p>}
             <p className="text-xs text-muted-foreground">This will be used for the patient to log into their portal.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" name="age" type="number" placeholder="42" required />
              {state.errors?.age && <p className="text-sm text-destructive">{state.errors.age[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select name="gender" required>
                <SelectTrigger id="gender">
                  <SelectValue placeholder="Select gender..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {state.errors?.gender && <p className="text-sm text-destructive">{state.errors.gender[0]}</p>}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="aadhaarNumber">Aadhaar Number (Optional)</Label>
            <Input id="aadhaarNumber" name="aadhaarNumber" placeholder="xxxx xxxx xxxx" />
            {state.errors?.aadhaarNumber && <p className="text-sm text-destructive">{state.errors.aadhaarNumber[0]}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="diagnosis">Initial Diagnosis</Label>
            <Input id="diagnosis" name="diagnosis" placeholder="e.g., Fever, Chest Pain" required />
            {state.errors?.diagnosis && <p className="text-sm text-destructive">{state.errors.diagnosis[0]}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assignedDoctorId">Assign Doctor</Label>
              <Select name="assignedDoctorId" required>
                <SelectTrigger id="assignedDoctorId">
                  <SelectValue placeholder="Select a doctor..." />
                </SelectTrigger>
                <SelectContent>
                  {doctors.map(doc => <SelectItem key={doc.id} value={doc.id}>{doc.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {state.errors?.assignedDoctorId && <p className="text-sm text-destructive">{state.errors.assignedDoctorId[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="bedId">Assign Bed (Optional)</Label>
              <Select name="bedId">
                <SelectTrigger id="bedId">
                  <SelectValue placeholder="Select an available bed..." />
                </SelectTrigger>
                <SelectContent>
                  {availableBeds.map(bed => <SelectItem key={bed.id} value={bed.id}>{`${bed.ward} - ${bed.id.split('-')[1]}`}</SelectItem>)}
                </SelectContent>
              </Select>
               {state.errors?.bedId && <p className="text-sm text-destructive">{state.errors.bedId[0]}</p>}
            </div>
          </div>

        </CardContent>
        <CardFooter className="justify-end">
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
