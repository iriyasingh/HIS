'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { patients } from '@/lib/data';
import type { LabReport, Patient } from '@/lib/types';
import { useNotifications } from '@/context/notification-provider';

export function ReportUploader({ patient }: { patient: Patient }) {
  const { toast } = useToast();
  const { addNotification } = useNotifications();
  const [reportType, setReportType] = React.useState<LabReport['type'] | ''>('');
  const [file, setFile] = React.useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportType || !file) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please select a report type and choose a file.',
      });
      return;
    }

    const masterPatientRecord = patients.find(p => p.id === patient.id);
    if (masterPatientRecord) {
        const newReport: LabReport = {
            id: `lab-${Date.now()}`,
            patientId: patient.id,
            type: reportType as LabReport['type'],
            uploadedAt: new Date().toISOString().split('T')[0],
            // In a real app, we'd upload the file and get a URL.
            // For this prototype, we'll use a placeholder image.
            fileUrl: `https://picsum.photos/seed/report${Date.now()}/600/800`
        };
        masterPatientRecord.labReports.push(newReport);

        addNotification({
            message: `New ${reportType} report uploaded for ${patient.name}`,
            patientId: patient.id,
        });

        toast({
            title: 'Report Uploaded',
            description: `The ${reportType} for ${patient.name} has been successfully attached.`,
        });
    }
  };


  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="patient-id">Patient</Label>
          <Input id="patient-id" value={`${patient.name} (ID: ${patient.id})`} readOnly />
        </div>
        <div className="space-y-2">
          <Label htmlFor="report-type">Report Type</Label>
          <Select onValueChange={(value) => setReportType(value as LabReport['type'])} value={reportType}>
            <SelectTrigger id="report-type">
              <SelectValue placeholder="Select type..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Blood Test">Blood Test</SelectItem>
              <SelectItem value="CT Scan">CT Scan</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="X-Ray">X-Ray</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="file-upload">Report File</Label>
        <Input id="file-upload" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      </div>
      <Button type="submit" className="w-full">
        <Upload className="mr-2 h-4 w-4" />
        Upload and Attach Report
      </Button>
    </form>
  );
}
