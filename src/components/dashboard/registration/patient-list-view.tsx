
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function PatientListView({ patients }: { patients: Patient[] }) {
  const [search, setSearch] = React.useState('');

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(search.toLowerCase()) ||
    patient.id.toLowerCase().includes(search.toLowerCase()) ||
    patient.diagnosis.toLowerCase().includes(search.toLowerCase())
  );
  
  return (
    <Card>
      <CardHeader>
          <CardTitle>All Patients</CardTitle>
          <CardDescription>
            A list of all patients currently in the system. {`Showing ${filteredPatients.length} of ${patients.length}.`}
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
              <TableHead className="hidden md:table-cell">Admission Date</TableHead>
              <TableHead>Diagnosis</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPatients.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={patient.avatarUrl} alt={patient.name} data-ai-hint="person face" />
                      <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{patient.name}</div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">{patient.admissionDate}</TableCell>
                <TableCell>{patient.diagnosis}</TableCell>
                <TableCell>
                  <Badge variant={patient.dischargeDate ? "secondary" : "default"}>
                    {patient.dischargeDate ? "Discharged" : "Admitted"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
