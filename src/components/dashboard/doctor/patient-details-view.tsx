'use client';

import * as React from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Patient, ClinicalNote, Medication, User, LabReport, LabOrder, RadiologyOrder, VitalSign } from '@/lib/types';
import { getBedById, getDoctorById, getUserById, getPatientById, patients as allPatients } from '@/lib/data';
import { FileText, Stethoscope, Beaker, Pill, MessageSquare, PlusCircle, Loader2, Save, ClipboardList, HeartPulse as VitalsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Label } from '@/components/ui/label';
import { useNotifications } from '@/context/notification-provider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { handleUpdateClinicalInfoAction, handleUpdateDischargeSummary } from '@/app/actions';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { VitalsChart } from './vitals-chart';

function NoteCard({ note }: { note: ClinicalNote }) {
  const author = getUserById(note.authorId) as User;
  const notePrefix = author.role === 'Doctor' ? "Doctor's Note" : "Nurse's Update";
  
  return (
    <div className="flex items-start gap-4">
      <Avatar className="h-9 w-9 border">
        <AvatarImage src={author?.avatarUrl} alt={author?.name} data-ai-hint="person face"/>
        <AvatarFallback>{author?.name.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center justify-between">
           <div>
            <p className="font-semibold">{author?.name}</p>
            <p className="text-xs font-medium text-muted-foreground">{notePrefix}</p>
          </div>
          <time className="text-xs text-muted-foreground">
            {note.createdAt ? format(new Date(note.createdAt), "PPpp") : ''}
          </time>
        </div>
        <div className="text-sm mt-1">{note.content}</div>
      </div>
    </div>
  );
}

function ReportViewer({ report }: { report: LabReport }) {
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
      </DialogContent>
    </Dialog>
  );
}

function UpdateClinicalInfoButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Update
    </Button>
  );
}

function UpdateSummaryButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      Save Summary
    </Button>
  );
}

export function PatientDetailsView({ patient: initialPatient }: { patient: Patient }) {
  const [patient, setPatient] = React.useState<Patient>(initialPatient);
  const doctor = getDoctorById(patient.assignedDoctorId);
  const bed = getBedById(patient.bedId || '');
  const [note, setNote] = React.useState('');
  const { addNotification } = useNotifications();
  const { toast } = useToast();
  
  const [medName, setMedName] = React.useState('');
  const [medDosage, setMedDosage] = React.useState('');
  const [medFrequency, setMedFrequency] = React.useState('');

  const [newLabOrderName, setNewLabOrderName] = React.useState('');
  const [newRadioOrderName, setNewRadioOrderName] = React.useState('');
  const [newRadioModality, setNewRadioModality] = React.useState<RadiologyOrder['modality'] | ''>('');


  const [clinicalInfoState, clinicalInfoFormAction] = React.useActionState(handleUpdateClinicalInfoAction, { message: null, errors: null });
  const [dischargeSummaryState, dischargeSummaryFormAction] = React.useActionState(handleUpdateDischargeSummary, { message: null, errors: null });
  
  React.useEffect(() => {
    if (clinicalInfoState.message === 'Clinical info updated successfully.') {
      toast({
        title: "Success",
        description: "Clinical write-up and treatment plan have been updated.",
      });
      addNotification({
        message: `Clinical write-up updated for ${patient.name}`,
        patientId: patient.id,
      });
    }
    if (dischargeSummaryState.message === 'Discharge summary updated successfully.') {
      toast({
        title: "Success",
        description: "Discharge summary has been saved.",
      });
      addNotification({
        message: `Discharge summary updated for ${patient.name}`,
        patientId: patient.id,
      });
    }
  }, [clinicalInfoState, dischargeSummaryState, toast, addNotification, patient.name, patient.id]);

  // This effect ensures that if the parent passes a new patient prop, the state updates.
  React.useEffect(() => {
    const updatedPatient = getPatientById(initialPatient.id);
    if (updatedPatient) {
      setPatient(JSON.parse(JSON.stringify(updatedPatient)));
    }
  }, [initialPatient, clinicalInfoState, dischargeSummaryState]);
  
  const infoItems = [
    { label: 'Age', value: patient.age },
    { label: 'Gender', value: patient.gender },
    { label: 'Aadhaar', value: patient.aadhaarNumber || 'N/A' },
    { label: 'Admission', value: patient.admissionDate },
    { label: 'Doctor', value: doctor?.name || 'N/A' },
    { label: 'Bed', value: bed ? `${bed.ward} - ${bed.id.split('-')[1]}` : 'N/A' },
  ];

  const handleAddNote = () => {
    if (note.trim()) {
      const newNote: ClinicalNote = {
        id: `note-${Date.now()}`,
        authorId: 'user-1', // Mocking the current doctor
        content: note,
        createdAt: new Date().toISOString(),
      };
      
      const masterPatientRecord = allPatients.find(p => p.id === patient.id);
      if (masterPatientRecord) {
        masterPatientRecord.notes.unshift(newNote);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
      }
      
      addNotification({
        message: `New note added for ${patient.name}`,
        patientId: patient.id,
      });
      setNote('');
    }
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (medName.trim() && medDosage.trim() && medFrequency.trim()) {
      const newMedication: Medication = {
        id: `med-${Date.now()}`,
        name: medName,
        dosage: medDosage,
        frequency: medFrequency,
        duration: 'Ongoing', // Default value
        status: 'pending',
        givenAt: new Date().toISOString(),
      };
      
      const masterPatientRecord = allPatients.find(p => p.id === patient.id);
      if (masterPatientRecord) {
        masterPatientRecord.medications.push(newMedication);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
      }

      addNotification({
        message: `New medication '${medName}' added for ${patient.name}`,
        patientId: patient.id,
      });
      // Reset form
      setMedName('');
      setMedDosage('');
      setMedFrequency('');
    }
  };

  const handleAddLabOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLabOrderName.trim()) {
      const newOrder: LabOrder = {
        id: `lo-${Date.now()}`,
        testName: newLabOrderName,
        status: 'ordered',
        orderTimestamp: new Date().toISOString(),
        orderedBy: 'user-1', // Mocking current doctor
      };
      const masterPatientRecord = allPatients.find(p => p.id === patient.id);
      if (masterPatientRecord) {
        masterPatientRecord.labOrders.push(newOrder);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
        addNotification({ message: `New lab order for ${patient.name}: ${newLabOrderName}`, patientId: patient.id });
        setNewLabOrderName('');
      }
    }
  };

  const handleAddRadiologyOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRadioOrderName.trim() && newRadioModality) {
      const newOrder: RadiologyOrder = {
        id: `ro-${Date.now()}`,
        testName: newRadioOrderName,
        modality: newRadioModality,
        status: 'ordered',
        orderTimestamp: new Date().toISOString(),
        orderedBy: 'user-1', // Mocking current doctor
      };
      const masterPatientRecord = allPatients.find(p => p.id === patient.id);
      if (masterPatientRecord) {
        masterPatientRecord.radiologyOrders.push(newOrder);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
        addNotification({ message: `New radiology order for ${patient.name}: ${newRadioOrderName}`, patientId: patient.id });
        setNewRadioOrderName('');
        setNewRadioModality('');
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col items-start gap-4 sm:flex-row">
          <Avatar className="h-20 w-20 border">
            <AvatarImage src={patient.avatarUrl} alt={patient.name} data-ai-hint="person face" />
            <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="font-headline text-2xl">{patient.name}</CardTitle>
            <CardDescription>
              Patient ID: {patient.id} | Diagnosis: {patient.diagnosis}
            </CardDescription>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
              {infoItems.map(item => (
                <div key={item.label} className="flex">
                  <span className="w-24 font-medium text-muted-foreground">{item.label}</span>
                  <span className="font-semibold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>
      
      <Tabs defaultValue="notes" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 md:grid-cols-7">
          <TabsTrigger value="notes"><Stethoscope className="mr-2"/>Clinical Write-up</TabsTrigger>
          <TabsTrigger value="vitals"><VitalsIcon className="mr-2"/>Vitals</TabsTrigger>
          <TabsTrigger value="progress"><MessageSquare className="mr-2"/>Progress Notes</TabsTrigger>
          <TabsTrigger value="meds"><Pill className="mr-2"/>Medications</TabsTrigger>
          <TabsTrigger value="orders"><ClipboardList className="mr-2"/>Orders</TabsTrigger>
          <TabsTrigger value="labs"><Beaker className="mr-2"/>Lab Reports</TabsTrigger>
          <TabsTrigger value="summary"><FileText className="mr-2"/>Discharge</TabsTrigger>
        </TabsList>
        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Clinical Write-up & Treatment Plan</CardTitle>
              <CardDescription>Last updated: {patient.clinicalInfoLastUpdated ? format(new Date(patient.clinicalInfoLastUpdated), "PPpp") : 'N/A'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <form action={clinicalInfoFormAction} className="space-y-4">
                <input type="hidden" name="patientId" value={patient.id} />
                <div className="space-y-2">
                  <Label htmlFor="clinical-writeup">Clinical Write-up</Label>
                  <Textarea id="clinical-writeup" name="clinicalWriteUp" defaultValue={patient.clinicalWriteUp} rows={8} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="treatment-plan">Treatment Plan</Label>
                  <Textarea id="treatment-plan" name="treatmentPlan" defaultValue={patient.treatmentPlan} rows={4} placeholder="Treatment Plan..."/>
                </div>
                <div className="flex items-center gap-4">
                    <UpdateClinicalInfoButton />
                    {clinicalInfoState?.message && <p className="text-sm text-muted-foreground">{clinicalInfoState.message}</p>}
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
         <TabsContent value="vitals">
          <div className="space-y-6">
            <VitalsChart vitals={patient.vitals || []} />
            <Card>
              <CardHeader>
                <CardTitle>Vitals History</CardTitle>
                <CardDescription>A complete log of all recorded vital signs for this patient.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Temp (°C)</TableHead>
                      <TableHead>Heart Rate</TableHead>
                      <TableHead>Blood Pressure</TableHead>
                      <TableHead>Resp. Rate</TableHead>
                      <TableHead>SpO2 (%)</TableHead>
                      <TableHead>Recorded By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patient.vitals && patient.vitals.length > 0 ? patient.vitals.map(vital => (
                      <TableRow key={vital.id}>
                        <TableCell>{format(new Date(vital.timestamp), "PPpp")}</TableCell>
                        <TableCell>{vital.temperature.toFixed(1)}</TableCell>
                        <TableCell>{vital.heartRate}</TableCell>
                        <TableCell>{vital.bloodPressure}</TableCell>
                        <TableCell>{vital.respiratoryRate}</TableCell>
                        <TableCell>{vital.oxygenSaturation}</TableCell>
                        <TableCell>{getUserById(vital.recordedBy)?.name || 'Unknown'}</TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center h-24">No vital signs recorded yet.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        <TabsContent value="progress">
          <Card>
            <CardHeader>
              <CardTitle>Progress Notes & Updates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Textarea 
                  placeholder="Write a new progress note..." 
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                />
                <Button onClick={handleAddNote} disabled={!note.trim()}>Add Note</Button>
              </div>
              <div className="space-y-6">
                {patient.notes.length > 0 ? (
                  patient.notes.map(note => <NoteCard key={note.id} note={note} />)
                ) : (
                  <p className="text-center text-muted-foreground py-4">No progress notes yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="meds">
          <Card>
            <CardHeader>
              <CardTitle>Medication Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddMedication} className="mb-6 space-y-4 rounded-lg border bg-card p-4">
                <h4 className="font-medium">Add New Medication</h4>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <Label htmlFor="medName" className="text-xs">Medication Name</Label>
                    <Input id="medName" value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="e.g., Lisinopril" />
                  </div>
                  <div>
                    <Label htmlFor="medDosage" className="text-xs">Dosage</Label>
                    <Input id="medDosage" value={medDosage} onChange={(e) => setMedDosage(e.target.value)} placeholder="e.g., 10mg" />
                  </div>
                  <div>
                    <Label htmlFor="medFrequency" className="text-xs">Frequency</Label>
                    <Input id="medFrequency" value={medFrequency} onChange={(e) => setMedFrequency(e.target.value)} placeholder="e.g., Once daily" />
                  </div>
                </div>
                <Button type="submit" size="sm">
                  <PlusCircle className="mr-2" />
                  Add Medication
                </Button>
              </form>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Given</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patient.medications.map(med => (
                    <TableRow key={med.id}>
                      <TableCell className="font-medium">{med.name}</TableCell>
                      <TableCell>{med.dosage}</TableCell>
                      <TableCell>{med.frequency}</TableCell>
                      <TableCell>
                        <Badge variant={med.status === 'given' ? 'default' : 'secondary'}>{med.status}</Badge>
                      </TableCell>
                       <TableCell>{med.givenAt ? format(new Date(med.givenAt), "PPpp") : 'N/A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Diagnostic Orders</CardTitle>
              <CardDescription>Order new lab and radiology tests for the patient.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Lab Order Form */}
                <div className="space-y-4 rounded-lg border bg-card p-4">
                  <h4 className="font-medium">New Lab Order</h4>
                  <form onSubmit={handleAddLabOrder} className="space-y-4">
                    <div>
                      <Label htmlFor="labTestName">Test Name</Label>
                      <Input id="labTestName" value={newLabOrderName} onChange={e => setNewLabOrderName(e.target.value)} placeholder="e.g., Complete Blood Count" />
                    </div>
                    <Button type="submit" size="sm" className="w-full">
                      <PlusCircle className="mr-2" />
                      Order Lab Test
                    </Button>
                  </form>
                </div>
                {/* Radiology Order Form */}
                <div className="space-y-4 rounded-lg border bg-card p-4">
                  <h4 className="font-medium">New Radiology Order</h4>
                  <form onSubmit={handleAddRadiologyOrder} className="space-y-4">
                    <div>
                      <Label htmlFor="radioTestName">Test Name</Label>
                      <Input id="radioTestName" value={newRadioOrderName} onChange={e => setNewRadioOrderName(e.target.value)} placeholder="e.g., Chest X-Ray, 2 Views" />
                    </div>
                    <div>
                      <Label htmlFor="radioModality">Modality</Label>
                      <Select onValueChange={(value) => setNewRadioModality(value as RadiologyOrder['modality'])} value={newRadioModality}>
                          <SelectTrigger id="radioModality">
                            <SelectValue placeholder="Select modality..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="X-Ray">X-Ray</SelectItem>
                            <SelectItem value="CT">CT Scan</SelectItem>
                            <SelectItem value="MRI">MRI</SelectItem>
                            <SelectItem value="Ultrasound">Ultrasound</SelectItem>
                          </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" size="sm" className="w-full">
                      <PlusCircle className="mr-2" />
                      Order Radiology Test
                    </Button>
                  </form>
                </div>
              </div>

              {/* Existing Orders */}
              <div className="space-y-4">
                <h4 className="font-medium text-lg">Existing Orders</h4>
                <div>
                  <h5 className="font-semibold mb-2">Lab Orders</h5>
                  <Table>
                    <TableHeader><TableRow><TableHead>Test</TableHead><TableHead>Ordered On</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {patient.labOrders.length > 0 ? patient.labOrders.map(order => (
                        <TableRow key={order.id}><TableCell>{order.testName}</TableCell><TableCell>{format(new Date(order.orderTimestamp), 'PPpp')}</TableCell><TableCell><Badge variant="secondary">{order.status}</Badge></TableCell></TableRow>
                      )) : <TableRow><TableCell colSpan={3} className="text-center">No lab orders.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
                <div>
                  <h5 className="font-semibold mb-2">Radiology Orders</h5>
                  <Table>
                    <TableHeader><TableRow><TableHead>Test</TableHead><TableHead>Modality</TableHead><TableHead>Ordered On</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {patient.radiologyOrders.length > 0 ? patient.radiologyOrders.map(order => (
                        <TableRow key={order.id}><TableCell>{order.testName}</TableCell><TableCell>{order.modality}</TableCell><TableCell>{format(new Date(order.orderTimestamp), 'PPpp')}</TableCell><TableCell><Badge variant="secondary">{order.status}</Badge></TableCell></TableRow>
                      )) : <TableRow><TableCell colSpan={4} className="text-center">No radiology orders.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="labs">
          <Card>
            <CardHeader><CardTitle>Lab & Radiology Reports</CardTitle></CardHeader>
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
                <p className="text-center text-muted-foreground py-8">No lab reports available.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="summary">
           <Card>
            <CardHeader>
              <CardTitle>Discharge Summary</CardTitle>
              <CardDescription>
                Create and finalize the patient's discharge summary. Last updated: {patient.dischargeSummaryLastUpdated ? format(new Date(patient.dischargeSummaryLastUpdated), "PPpp") : 'N/A'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form action={dischargeSummaryFormAction} className="space-y-4">
                <input type="hidden" name="patientId" value={patient.id} />
                <Textarea
                  name="dischargeSummary"
                  defaultValue={patient.dischargeSummary}
                  rows={15}
                  placeholder="Write the discharge summary here..."
                />
                <div className="flex items-center gap-4">
                  <UpdateSummaryButton />
                  {dischargeSummaryState?.message && <p className="text-sm text-muted-foreground">{dischargeSummaryState.message}</p>}
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
