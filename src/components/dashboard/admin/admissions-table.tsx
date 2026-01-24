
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
import type { Patient } from "@/lib/types";
import { getBedById, getDoctorById } from '@/lib/data';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function AdmissionsTable({ patients }: { patients: Patient[] }) {
  const [search, setSearch] = React.useState('');

  const filteredPatients = patients.filter(patient => 
      patient.name.toLowerCase().includes(search.toLowerCase()) ||
      patient.id.toLowerCase().includes(search.toLowerCase()) ||
      patient.diagnosis.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card className="flex flex-1 flex-col">
      <CardHeader>
        <CardTitle>Current Admissions</CardTitle>
        <CardDescription>
          A list of all patients currently admitted. {`Showing ${filteredPatients.length} of ${patients.length}.`}
        </CardDescription>
        <div className="relative pt-2">
            <Search className="absolute left-2.5 top-4.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search admissions..."
                className="w-full pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Diagnosis</TableHead>
              <TableHead>Bed</TableHead>
              <TableHead>Doctor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPatients.map((patient) => {
              const doctor = getDoctorById(patient.assignedDoctorId);
              const bed = getBedById(patient.bedId || '');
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
                        <div className="text-sm text-muted-foreground">ID: {patient.id}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{patient.diagnosis}</TableCell>
                  <TableCell>
                    {bed ? `${bed.ward} - ${bed.id.split('-')[1]}` : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {doctor?.name || 'Unassigned'}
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
