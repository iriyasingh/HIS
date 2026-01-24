
'use client';
import * as React from 'react';
import Link from "next/link";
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
import { Button } from "@/components/ui/button";
import { ArrowRight, Search } from "lucide-react";
import type { Patient } from "@/lib/types";
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface PatientListProps {
    patients: Patient[];
    title: string;
    description: string;
}

export function PatientList({ patients, title, description }: PatientListProps) {
    const [search, setSearch] = React.useState('');

    const filteredPatients = patients.filter(patient => 
        patient.name.toLowerCase().includes(search.toLowerCase()) ||
        patient.id.toLowerCase().includes(search.toLowerCase()) ||
        patient.diagnosis.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </div>
                <div className="w-full sm:w-auto sm:max-w-xs">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search patients..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>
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
                <TableHead><span className="sr-only">Actions</span></TableHead>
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
                        <div>
                            <div className="font-medium">{patient.name}</div>
                            <div className="text-sm text-muted-foreground">ID: {patient.id}</div>
                        </div>
                    </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{patient.admissionDate}</TableCell>
                    <TableCell>{patient.diagnosis}</TableCell>
                    <TableCell>
                    <Badge variant={patient.dischargeDate ? "secondary" : "default"}>
                        {patient.dischargeDate ? "Discharged" : "Admitted"}
                    </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                    <Button asChild variant="ghost" size="icon">
                        <Link href={`/doctor/patients/${patient.id}`}>
                        <ArrowRight className="h-4 w-4" />
                        <span className="sr-only">View Details</span>
                        </Link>
                    </Button>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
