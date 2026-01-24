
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
import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export function ClaimsOverview({ patients }: { patients: Patient[] }) {
  const [search, setSearch] = React.useState('');

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(search.toLowerCase()) ||
    patient.id.toLowerCase().includes(search.toLowerCase()) ||
    patient.insurance.provider.toLowerCase().includes(search.toLowerCase()) ||
    patient.insurance.policyNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Claims</CardTitle>
        <CardDescription>
          A summary of patient billing and insurance details. {`Showing ${filteredPatients.length} of ${patients.length}.`}
        </CardDescription>
        <div className="relative pt-2">
            <Search className="absolute left-2.5 top-4.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search by name, ID, provider, or policy..."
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
              <TableHead>Provider</TableHead>
              <TableHead>Policy #</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Group #</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total Bill</TableHead>
              <TableHead className="text-right">Amount Due</TableHead>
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
                <TableCell>{patient.insurance.provider}</TableCell>
                <TableCell className="font-mono text-xs">{patient.insurance.policyNumber}</TableCell>
                <TableCell>{patient.insurance.planName}</TableCell>
                <TableCell className="font-mono text-xs">{patient.insurance.groupNumber}</TableCell>
                <TableCell>
                  <Badge variant={patient.insurance.isVerified ? 'default' : 'secondary'} className={cn(patient.insurance.isVerified && 'bg-green-500')}>
                    {patient.insurance.isVerified ? 'Verified' : 'Pending'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">${patient.billingSummary.total.toLocaleString()}</TableCell>
                <TableCell className="text-right font-semibold text-destructive">${patient.billingSummary.due.toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
