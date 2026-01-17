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

export function ClaimsOverview({ patients }: { patients: Patient[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Patient Claims</CardTitle>
        <CardDescription>A summary of patient billing and insurance details.</CardDescription>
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
            {patients.map((patient) => (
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
