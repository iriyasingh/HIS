
'use client';
import * as React from 'react';
import { useFormStatus } from 'react-dom';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Patient, ClinicalNote, User, LabReport, VitalSign } from "@/lib/types";
import { getBedById, getUserById, patients as allPatients, getPatientById } from '@/lib/data';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useNotifications } from '@/context/notification-provider';
import { CheckCircle, Beaker, FileText, Stethoscope, Loader2, Save, ClipboardList, HeartPulse as VitalsIcon, Search } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { handleUpdateDischargeSummary } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
            {format(new Date(note.createdAt), "PPpp")}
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

function UpdateSummaryButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
      Save Summary
    </Button>
  );
}

function PatientChartDialog({ patient: initialPatient }: { patient: Patient }) {
  const { addNotification } = useNotifications();
  const [patient, setPatient] = React.useState(initialPatient);
  const [isOpen, setIsOpen] = React.useState(false);
  const [nursingNote, setNursingNote] = React.useState('');
  const { toast } = useToast();
  const [dischargeSummaryState, dischargeSummaryFormAction] = React.useActionState(handleUpdateDischargeSummary, { message: null, errors: null });

  const [temperature, setTemperature] = React.useState('');
  const [heartRate, setHeartRate] = React.useState('');
  const [bloodPressure, setBloodPressure] = React.useState('');
  const [respiratoryRate, setRespiratoryRate] = React.useState('');
  const [oxygenSaturation, setOxygenSaturation] = React.useState('');

  // Poll for updates when the dialog is open
  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const interval = setInterval(() => {
      const freshPatientData = getPatientById(initialPatient.id);
      if (freshPatientData && JSON.stringify(patient) !== JSON.stringify(freshPatientData)) {
        setPatient(JSON.parse(JSON.stringify(freshPatientData)));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, initialPatient.id, patient]);

  React.useEffect(() => {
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
  }, [dischargeSummaryState, toast, addNotification, patient.name, patient.id]);

  const handleMarkAsGiven = (medicationId: string) => {
    const masterPatientRecord = allPatients.find(p => p.id === patient.id);
    if (masterPatientRecord) {
      let medName = '';
      masterPatientRecord.medications = masterPatientRecord.medications.map(med => {
        if (med.id === medicationId) {
          medName = med.name;
          return { ...med, status: 'given' as const };
        }
        return med;
      });

      setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
      
      addNotification({
        message: `Medication '${medName}' was given to ${patient.name}.`,
        patientId: patient.id,
      });
    }
  };

  const handleAddNursingNote = () => {
    if (nursingNote.trim()) {
      const newNote: ClinicalNote = {
        id: `note-${Date.now()}`,
        authorId: 'user-3', // Mocking nurse 'Chloe Bennett'
        content: nursingNote,
        createdAt: new Date().toISOString(),
      };
      
      const masterPatientRecord = allPatients.find(p => p.id === patient.id);
      if (masterPatientRecord) {
        masterPatientRecord.notes.unshift(newNote);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));
      }
      
      addNotification({
        message: `New nursing note added for ${patient.name}`,
        patientId: patient.id,
      });
      setNursingNote('');
    }
  };

  const handleAddVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!temperature || !heartRate || !bloodPressure || !respiratoryRate || !oxygenSaturation) {
        toast({
            variant: 'destructive',
            title: 'Missing Fields',
            description: 'Please fill in all vital signs fields.',
        });
        return;
    }

    const newVital: VitalSign = {
        id: `vital-${Date.now()}`,
        timestamp: new Date().toISOString(),
        temperature: parseFloat(temperature),
        heartRate: parseInt(heartRate, 10),
        bloodPressure,
        respiratoryRate: parseInt(respiratoryRate, 10),
        oxygenSaturation: parseInt(oxygenSaturation, 10),
        recordedBy: 'user-3', // Mocking nurse 'Chloe Bennett'
    };

    const masterPatientRecord = allPatients.find(p => p.id === patient.id);
    if (masterPatientRecord) {
        if (!masterPatientRecord.vitals) {
            masterPatientRecord.vitals = [];
        }
        masterPatientRecord.vitals.unshift(newVital);
        setPatient(JSON.parse(JSON.stringify(masterPatientRecord)));

        addNotification({
            message: `New vitals recorded for ${patient.name}`,
            patientId: patient.id,
        });

        // Reset form
        setTemperature('');
        setHeartRate('');
        setBloodPressure('');
        setRespiratoryRate('');
        setOxygenSaturation('');
        
        toast({
            title: 'Vitals Recorded',
            description: 'New vital signs have been added to the patient\'s chart.',
        });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">View Chart</Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl grid-rows-[auto,1fr] h-[90vh]">
        <DialogHeader>
          <DialogTitle>Chart: {patient.name}</DialogTitle>
          <DialogDescription>Patient ID: {patient.id} | Diagnosis: {patient.diagnosis}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 overflow-y-auto pr-4">
          <Tabs defaultValue="meds" className="w-full">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="write-up"><Stethoscope className="mr-2 h-4 w-4" />Clinical Info</TabsTrigger>
              <TabsTrigger value="vitals"><VitalsIcon className="mr-2 h-4 w-4" />Vitals</TabsTrigger>
              <TabsTrigger value="meds">Medication Orders</TabsTrigger>
              <TabsTrigger value="notes">Progress Notes</TabsTrigger>
              <TabsTrigger value="orders"><ClipboardList className="mr-2 h-4 w-4"/>Orders</TabsTrigger>
              <TabsTrigger value="labs"><Beaker className="mr-2 h-4 w-4" />Lab Reports</TabsTrigger>
              <TabsTrigger value="summary"><FileText className="mr-2"/>Discharge</TabsTrigger>
            </TabsList>
            <TabsContent value="write-up" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Clinical Write-up & Treatment Plan</CardTitle>
                        <CardDescription>This information is provided by the attending physician.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Clinical Write-up</h4>
                            <div className="text-sm rounded-md border p-4 bg-secondary min-h-[100px] whitespace-pre-wrap">{patient.clinicalWriteUp}</div>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Treatment Plan</h4>
                            <div className="text-sm rounded-md border p-4 bg-secondary min-h-[60px] whitespace-pre-wrap">{patient.treatmentPlan}</div>
                        </div>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="vitals" className="mt-4">
              <Card>
                <CardHeader>
                    <CardTitle>Record Vital Signs</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleAddVitals} className="space-y-4 rounded-lg border p-4">
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="temperature">Temp (°C)</Label>
                                <Input id="temperature" type="number" step="0.1" value={temperature} onChange={e => setTemperature(e.target.value)} placeholder="e.g., 36.6" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="heartRate">Heart Rate</Label>
                                <Input id="heartRate" type="number" value={heartRate} onChange={e => setHeartRate(e.target.value)} placeholder="e.g., 72" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bloodPressure">BP</Label>
                                <Input id="bloodPressure" value={bloodPressure} onChange={e => setBloodPressure(e.target.value)} placeholder="e.g., 120/80" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="respiratoryRate">Resp. Rate</Label>
                                <Input id="respiratoryRate" type="number" value={respiratoryRate} onChange={e => setRespiratoryRate(e.target.value)} placeholder="e.g., 16" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="oxygenSaturation">SpO2 (%)</Label>
                                <Input id="oxygenSaturation" type="number" value={oxygenSaturation} onChange={e => setOxygenSaturation(e.target.value)} placeholder="e.g., 98" />
                            </div>
                        </div>
                        <Button type="submit" size="sm">Record Vitals</Button>
                    </form>
                </CardContent>
              </Card>
               <Card className="mt-4">
                <CardHeader>
                    <CardTitle>Vitals History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Timestamp</TableHead>
                                <TableHead>Temp</TableHead>
                                <TableHead>HR</TableHead>
                                <TableHead>BP</TableHead>
                                <TableHead>RR</TableHead>
                                <TableHead>SpO2</TableHead>
                                <TableHead>Recorded By</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {patient.vitals && patient.vitals.length > 0 ? patient.vitals.map(vital => (
                                <TableRow key={vital.id}>
                                    <TableCell>{format(new Date(vital.timestamp), "PPpp")}</TableCell>
                                    <TableCell>{vital.temperature.toFixed(1)}°C</TableCell>
                                    <TableCell>{vital.heartRate}</TableCell>
                                    <TableCell>{vital.bloodPressure}</TableCell>
                                    <TableCell>{vital.respiratoryRate}</TableCell>
                                    <TableCell>{vital.oxygenSaturation}%</TableCell>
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
            </TabsContent>
            <TabsContent value="meds" className="mt-4">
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
                      {patient.medications.map(med => (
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
            </TabsContent>
            <TabsContent value="notes" className="mt-4">
                <div className="space-y-4">
                  <h3 className="font-semibold">Add Nursing Note</h3>
                  <div className="space-y-2">
                      <Textarea 
                        placeholder="Add a daily update for the patient..." 
                        value={nursingNote}
                        onChange={(e) => setNursingNote(e.target.value)}
                        rows={3}
                      />
                      <Button onClick={handleAddNursingNote} disabled={!nursingNote.trim()}>Add Update</Button>
                    </div>
                </div>
                <Separator className="my-6" />
                <div className="space-y-4">
                  <h3 className="font-semibold">Patient Updates & Notes</h3>
                  <div className="space-y-6">
                    {patient.notes.length > 0 ? (
                      patient.notes.map(note => <NoteCard key={note.id} note={note} />)
                    ) : (
                      <p className="text-center text-muted-foreground py-4">No progress notes available.</p>
                    )}
                  </div>
                </div>
            </TabsContent>
            <TabsContent value="orders" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Diagnostic Orders</CardTitle>
                  <CardDescription>Review of all diagnostic tests ordered by the physician.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                </CardContent>
              </Card>
            </TabsContent>
             <TabsContent value="labs">
              <Card>
                <CardHeader><CardTitle className="flex items-center"><Beaker className="mr-2" />Lab & Radiology Reports</CardTitle></CardHeader>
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
            <TabsContent value="summary" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Discharge Summary</CardTitle>
                  <CardDescription>
                    Review and update the patient's discharge summary. This is visible to the doctor and patient.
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
      </DialogContent>
    </Dialog>
  )
}

export function NurseStation({ patients }: { patients: Patient[] }) {
  const [search, setSearch] = React.useState('');

  const filteredPatients = patients.filter(patient => 
      patient.name.toLowerCase().includes(search.toLowerCase()) ||
      patient.id.toLowerCase().includes(search.toLowerCase()) ||
      patient.diagnosis.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admitted Patients</CardTitle>
        <CardDescription>
          Manage medication and nursing notes. {`Showing ${filteredPatients.length} of ${patients.length} patients.`}
        </CardDescription>
        <div className="relative pt-2">
            <Search className="absolute left-2.5 top-4.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search patients..."
                className="w-full pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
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
            {filteredPatients.map((patient) => {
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
