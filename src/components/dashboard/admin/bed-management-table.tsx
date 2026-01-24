import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Bed } from "@/lib/types";
import { getPatientById } from "@/lib/data";
import { cn } from "@/lib/utils";

export function BedManagementTable({ beds, highlightedBedIds }: { beds: Bed[], highlightedBedIds?: Set<string> }) {

  const getStatusVariant = (status: Bed['status']) => {
    switch (status) {
      case 'occupied': return 'destructive';
      case 'available': return 'default';
      case 'maintenance': return 'secondary';
      default: return 'outline';
    }
  }

  return (
    <Card className="flex flex-1 flex-col">
      <CardHeader>
        <CardTitle>Bed Status</CardTitle>
        <CardDescription>A list of all beds and their current status. Highlighted beds are in use by the selected department.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bed ID</TableHead>
              <TableHead>Ward</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Patient</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {beds.map((bed) => {
              const patient = bed.patientId ? getPatientById(bed.patientId) : null;
              const isHighlighted = highlightedBedIds?.has(bed.id);
              return (
                <TableRow key={bed.id} className={cn(isHighlighted && "bg-primary/10")}>
                  <TableCell className="font-medium">{bed.ward} - {bed.id.split('-')[1]}</TableCell>
                  <TableCell>{bed.ward}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(bed.status)} className={cn(bed.status === 'available' && "bg-green-500")}>
                      {bed.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {patient ? `${patient.name} (ID: ${patient.id})` : 'N/A'}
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
