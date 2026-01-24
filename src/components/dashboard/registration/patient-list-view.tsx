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

export function PatientListView({ patients }: { patients: Patient[] }) {
  return (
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
        {patients.map((patient) => (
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
  );
}
