
'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Progress } from "@/components/ui/progress";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import type { Patient, LabReport } from '@/lib/types';
import { getBedById, getDoctorById, getPatientById } from '@/lib/data';
import { Stethoscope, Pill, FileText, BedDouble, DollarSign, Wand2, Loader2, Info, ClipboardList, Beaker } from 'lucide-react';
import { useNotifications } from '@/context/notification-provider';
import { handleGeneratePatientSummary, handleSummarizeReport } from '@/app/actions';
import { format } from 'date-fns';

const patientSummaryInitialState = {
  message: null,
  patientSummary: null,
  errors: null,
};

function PatientSummarySubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Wand2 className="mr-2 h-4 w-4" />
      )}
      Explain My Condition in Simple Terms
    </Button>
  );
}

const reportSummaryInitialState = {
  message: null,
  summary: null,
  errors: null,
};

function SummarizeReportButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Summarize for me
        </Button>
    )
}

function ReportViewer({ report }: { report: LabReport }) {
  const [state, formAction] = React.useActionState(handleSummarizeReport, reportSummaryInitialState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Report</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{report.type} Report</DialogTitle>
          <DialogDescription>
            Patient: {getPatientById(report.patientId)?.name} | Uploaded: {report.uploadedAt}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-[60vh] overflow-y-auto">
          <img src={report.fileUrl} alt={`${report.type} report`} className="w-full h-auto rounded-md" data-ai-hint="medical report"/>
        </div>
        <div className="mt-4 border-t pt-4">
            <form action={formAction}>
                <input type="hidden" name="reportUrl" value={report.fileUrl} />
                <SummarizeReportButton />
            </form>
            {state.summary && (
                <div className="mt-4">
                    <h4 className="font-semibold mb-2">Report Summary</h4>
                    <Textarea
                        readOnly
                        value={state.summary}
                        className="min-h-[150px] bg-secondary/30"
                        rows={8}
                    />
                </div>
            )}
            {state.message && !state.summary && (
              <p className="text-sm text-destructive mt-2">{state.message}</p>
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


export function PatientPortal({ patient: initialPatient }: { patient: Patient }) {
  const [patient, setPatient] = React.useState(initialPatient);
  const [state, formAction] = React.useActionState(handleGeneratePatientSummary, patientSummaryInitialState);
  const { notifications } = useNotifications();
  const doctor = getDoctorById(patient.assignedDoctorId);
  const bed = getBedById(patient.bedId || '');

  React.useEffect(() => {
    const interval = setInterval(() => {
        const freshPatientData = getPatientById(initialPatient.id);
        if (freshPatientData && JSON.stringify(patient) !== JSON.stringify(freshPatientData)) {
            setPatient(JSON.parse(JSON.stringify(freshPatientData)));
        }
    }, 1000);

    return () => clearInterval(interval);
  }, [initialPatient.id, patient]);

  const allOrders = [
    ...patient.labOrders.map(o => ({ ...o, type: 'Lab' })),
    ...patient.radiologyOrders.map(o => ({ ...o, type: 'Radiology' })),
  ].sort((a, b) => new Date(b.orderTimestamp).getTime() - new Date(a.orderTimestamp).getTime());


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-3 bg-card/50">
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
      
      {patient.dischargeSummary && (
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText /> Discharge Summary</CardTitle>
            <CardDescription>A summary of your hospital stay and follow-up instructions from your care team.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              readOnly
              value={patient.dischargeSummary}
              className="min-h-[200px] bg-secondary/30 whitespace-pre-wrap"
              rows={10}
            />
          </CardContent>
        </Card>
      )}

      <Card className="lg:col-span-3">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Info /> Your Health Explained</CardTitle>
            <CardDescription>Click the button below to get a simple, easy-to-understand explanation of your condition and treatment plan from our AI assistant.</CardDescription>
        </CardHeader>
        <CardContent>
            <form action={formAction} className="space-y-4">
                <input type="hidden" name="clinicalWriteUp" value={patient.clinicalWriteUp} />
                <input type="hidden" name="treatmentPlan" value={patient.treatmentPlan} />
                <PatientSummarySubmitButton />
            </form>
             {state.patientSummary && (
              <div className="mt-6 border-t pt-6">
                <h3 className="font-headline text-lg font-semibold flex items-center mb-2">
                  A Simple Summary
                </h3>
                <Textarea
                  readOnly
                  value={state.patientSummary}
                  className="min-h-[150px] bg-secondary/30"
                  rows={8}
                />
              </div>
            )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><ClipboardList /> My Tests & Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Test Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allOrders.length > 0 ? allOrders.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.testName}</TableCell>
                  <TableCell>{order.type}</TableCell>
                  <TableCell>{format(new Date(order.orderTimestamp), 'PPP')}</TableCell>
                  <TableCell><Badge variant="secondary">{order.status}</Badge></TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">You have no pending or completed test orders.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Beaker /> My Lab Reports</CardTitle>
        </CardHeader>
        <CardContent>
          {patient.labReports.length > 0 ? (
            <ul className="space-y-2">
              {patient.labReports.map(report => (
                <li key={report.id} className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="font-medium">{report.type}</p>
                    <p className="text-sm text-muted-foreground">Uploaded: {report.uploadedAt}</p>
                  </div>
                  <ReportViewer report={report} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-muted-foreground py-8">You have no lab reports available.</p>
          )}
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
