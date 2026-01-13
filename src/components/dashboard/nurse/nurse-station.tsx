'use client';
import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Patient, ClinicalNote, Medication } from "@/lib/types";
import { getBedById, getUserById } from '@/lib/data';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useNotifications } from '@/context/notification-provider';
import { CheckCircle } from 'lucide-react';

function NoteCard({ note }: { note: ClinicalNote }) {
  const author = getUserById(note.authorId);
  return (
    <div className="flex items-start gap-4">
      <Avatar className="h-9 w-9 border">
        <AvatarImage src={author?.avatarUrl} alt={author?.name} data-ai-hint="person face"/>
        <AvatarFallback>{author?.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="font-semibold">{author?.name}</p>
          <time className="text-xs text-muted-foreground">
            {format(new Date(note.createdAt), "PPpp")}
          </time>
        </div>
        <p className="text-sm text-muted-foreground">{note.content}</p>
      </div>
    </div>
  );
}


function PatientChartDialog({ patient }: { patient: Patient }) {
  const { addNotification } = useNotifications();
  // We need to manage the patient state locally to reflect UI changes instantly
  const [localPatient, setLocalPatient] = React.useState(patient);

  const handleMarkAsGiven = (medicationId: string) => {
    const updatedPatient = {
      ...localPatient,
      medications: localPatient.medications.map(med => {
        if (med.id === medicationId) {
          addNotification({
            message: `Medication '${med.name}' was given to ${localPatient.name}.`,
            patientId: localPatient.id,
          });
          return { ...med, status: 'given' as const };
        }
        return med;
      }),
    };
    setLocalPatient(updatedPatient);
    // In a real app, you would also call an API to persist this change.
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Chart</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Chart: {localPatient.name}</DialogTitle>
          <CardDescription>Patient ID: {localPatient.id} | Diagnosis: {localPatient.diagnosis}</CardDescription>
        </DialogHeader>
        <div className="mt-4 space-y-6 max-h-[60vh] overflow-y-auto pr-4">
           <div className="space-y-4">
            <h3 className="font-semibold">Medication Orders</h3>
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {localPatient.medications.map(med => (
                    <TableRow key={med.id}>
                      <TableCell className="font-medium">{med.name}</TableCell>
                      <TableCell>{med.dosage}</TableCell>
                      <TableCell>{med.frequency}</TableCell>
                      <TableCell>
                        <Badge variant={med.status === 'given' ? 'default' : 'secondary'}>{med.status}</Badge>
                      </TableCell>
                       <TableCell className="text-right">
                        {med.status === 'pending' && (
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={() => handleMarkAsGiven(med.id)}
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark as Given
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="font-semibold">Doctor's Progress Notes</h3>
            <div className="space-y-6">
              {localPatient.notes.length > 0 ? (
                localPatient.notes.map(note => <NoteCard key={note.id} note={note} />)
              ) : (
                <p className="text-center text-muted-foreground py-4">No progress notes available.</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function NurseStation({ patients }: { patients: Patient[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Admitted Patients</CardTitle>
        <CardDescription>Manage medication and nursing notes.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Bed</TableHead>
              <TableHead>Pending Meds</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.map((patient) => {
              const bed = getBedById(patient.bedId || '');
              const pendingMeds = patient.medications.filter(m => m.status === 'pending').length;
              return (
                <TableRow key={patient.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={patient.avatarUrl} alt={patient.name} data-ai-hint="person face" />
                        <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{patient.name}</div>
                        <div className="text-sm text-muted-foreground">{patient.diagnosis}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {bed ? `${bed.ward} - ${bed.id.split('-')[1]}` : 'N/A'}
                  </TableCell>
                  <TableCell>
                    <span className={`font-semibold ${pendingMeds > 0 ? 'text-destructive' : 'text-primary'}`}>
                      {pendingMeds}
                    </span>
                  </TableCell>
                  <TableCell>
                    <PatientChartDialog patient={patient} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
