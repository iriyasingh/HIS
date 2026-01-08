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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { Patient } from '@/lib/types';
import { getBedById, getDoctorById } from '@/lib/data';
import { FileText, Stethoscope, Beaker, Pill, StickyNote } from 'lucide-react';
import { GenerateDischargeSummary } from './generate-discharge-summary';

export function PatientDetailsView({ patient }: { patient: Patient }) {
  const doctor = getDoctorById(patient.assignedDoctorId);
  const bed = getBedById(patient.bedId || '');

  const infoItems = [
    { label: 'Age', value: patient.age },
    { label: 'Gender', value: patient.gender },
    { label: 'Admission', value: patient.admissionDate },
    { label: 'Doctor', value: doctor?.name || 'N/A' },
    { label: 'Bed', value: bed ? `${bed.ward} - ${bed.id.split('-')[1]}` : 'N/A' },
  ];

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
            <CardDescription>{patient.diagnosis}</CardDescription>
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
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="notes"><Stethoscope className="mr-2"/>Clinical Notes</TabsTrigger>
          <TabsTrigger value="meds"><Pill className="mr-2"/>Medications</TabsTrigger>
          <TabsTrigger value="labs"><Beaker className="mr-2"/>Lab Reports</TabsTrigger>
          <TabsTrigger value="summary"><FileText className="mr-2"/>Discharge</TabsTrigger>
        </TabsList>
        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle>Clinical Write-up & Treatment Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea defaultValue={patient.clinicalWriteUp} rows={8} />
              <Textarea defaultValue={patient.treatmentPlan} rows={4} placeholder="Treatment Plan..."/>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="meds">
          <Card>
            <CardHeader>
              <CardTitle>Medication Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Medication</TableHead>
                    <TableHead>Dosage</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Status</TableHead>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                      <Badge>View</Badge>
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
          <GenerateDischargeSummary patient={patient} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
