'use client';

import * as React from 'react';
import { useInterval } from 'react-use';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from "@/components/ui/progress";
import type { Patient } from '@/lib/types';
import { getBedById, getDoctorById, getPatientById } from '@/lib/data';
import { Stethoscope, Pill, FileText, BedDouble, DollarSign } from 'lucide-react';
import { useNotifications } from '@/context/notification-provider';

export function PatientPortal({ patient: initialPatient }: { patient: Patient }) {
  const [patient, setPatient] = React.useState(initialPatient);
  const { notifications } = useNotifications();
  const doctor = getDoctorById(patient.assignedDoctorId);
  const bed = getBedById(patient.bedId || '');

  useInterval(() => {
    const freshPatientData = getPatientById(initialPatient.id);
    if (freshPatientData && JSON.stringify(patient) !== JSON.stringify(freshPatientData)) {
      setPatient(JSON.parse(JSON.stringify(freshPatientData)));
    }
  }, 1000);


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle>Welcome, {patient.name}</CardTitle>
          <CardDescription>Your current health summary.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-3">
                <Stethoscope className="h-6 w-6 text-primary"/>
                <div>
                    <p className="text-muted-foreground">Doctor</p>
                    <p className="font-semibold">{doctor?.name}</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <BedDouble className="h-6 w-6 text-primary"/>
                <div>
                    <p className="text-muted-foreground">Bed</p>
                    <p className="font-semibold">{bed ? `${bed.ward} - ${bed.id.split('-')[1]}` : 'N/A'}</p>
                </div>
            </div>
             <div className="flex items-center gap-3 col-span-2">
                <FileText className="h-6 w-6 text-primary"/>
                <div>
                    <p className="text-muted-foreground">Diagnosis</p>
                    <p className="font-semibold">{patient.diagnosis}</p>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Pill /> Prescribed Medications</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medication</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Frequency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patient.medications.map(med => (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell>{med.dosage}</TableCell>
                  <TableCell>{med.frequency}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><DollarSign /> Billing Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <div className="flex justify-between font-mono text-lg mb-1">
                    <span>${patient.billingSummary.paid.toLocaleString()}</span>
                    <span>${patient.billingSummary.total.toLocaleString()}</span>
                </div>
                <Progress value={(patient.billingSummary.paid / patient.billingSummary.total) * 100} />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Paid</span>
                    <span>Total</span>
                </div>
            </div>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Amount Due</p>
                <p className="text-2xl font-bold text-destructive">${patient.billingSummary.due.toLocaleString()}</p>
            </div>
        </CardContent>
        <CardFooter>
            <p className="text-xs text-muted-foreground">Ins. Provider: {patient.insurance.provider}</p>
        </CardFooter>
      </Card>
    </div>
  );
}
