
'use client';
import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Patient, Medication, PharmacyInventoryItem } from '@/lib/types';
import { getDoctorById, pharmacyInventory, patients as allPatients } from '@/lib/data';
import { useInterval } from 'react-use';
import { Search } from 'lucide-react';

interface PendingPrescription extends Medication {
  patient: { id: string; name: string; };
  doctor: { name: string; };
}

function DispenseDialog({ prescription, onDispense }: { prescription: PendingPrescription, onDispense: () => void }) {
  const { toast } = useToast();
  const [selectedBatch, setSelectedBatch] = React.useState('');
  const [quantity, setQuantity] = React.useState(1);
  const [open, setOpen] = React.useState(false);

  const availableBatches = pharmacyInventory.filter(
    (item) => item.medicationName === prescription.name && item.quantity > 0
  );

  const handleDispense = () => {
    if (!selectedBatch) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please select a batch to dispense from.',
      });
      return;
    }
    
    const patient = allPatients.find(p => p.id === prescription.patient.id);
    const pres = patient?.medications.find(m => m.id === prescription.id);
    const inventoryItem = pharmacyInventory.find(i => i.id === selectedBatch);

    if (patient && pres && inventoryItem) {
      if (inventoryItem.quantity < quantity) {
          toast({ variant: 'destructive', title: 'Error', description: 'Not enough stock in selected batch.' });
          return;
      }
      pres.dispenseStatus = 'dispensed';
      inventoryItem.quantity -= quantity;
      
      toast({
        title: 'Medication Dispensed',
        description: `${prescription.name} has been dispensed to ${prescription.patient.name}.`,
      });
      onDispense(); // This will trigger a re-render in the parent
      setOpen(false); // Close dialog
    } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not find patient or inventory item.' });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Dispense</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dispense: {prescription.name}</DialogTitle>
          <DialogDescription>
            Dispensing for {prescription.patient.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="batch-select">Select Batch</Label>
            <Select onValueChange={setSelectedBatch}>
              <SelectTrigger id="batch-select">
                <SelectValue placeholder="Select batch..." />
              </SelectTrigger>
              <SelectContent>
                {availableBatches.length > 0 ? availableBatches.map(batch => (
                  <SelectItem key={batch.id} value={batch.id}>
                    {batch.batchNumber} (Expires: {batch.expiryDate}, Stock: {batch.quantity})
                  </SelectItem>
                )) : <SelectItem value="none" disabled>No batches available</SelectItem>}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} min="1" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleDispense}>Confirm Dispense</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export function PrescriptionQueue({ patients }: { patients: Patient[] }) {
    const [tick, setTick] = React.useState(0);
    const [search, setSearch] = React.useState('');
    const forceUpdate = () => setTick(t => t + 1);

    const pendingPrescriptions: PendingPrescription[] = React.useMemo(() => {
        const allPending = patients.flatMap(patient => 
            patient.medications
                .filter(med => med.dispenseStatus === 'pending')
                .map(med => ({
                    ...med,
                    patient: { id: patient.id, name: patient.name },
                    doctor: { name: getDoctorById(patient.assignedDoctorId)?.name || 'N/A' }
                }))
        );

        if (!search) {
            return allPending;
        }

        const lowercasedSearch = search.toLowerCase();
        return allPending.filter(p => 
            p.patient.name.toLowerCase().includes(lowercasedSearch) ||
            p.name.toLowerCase().includes(lowercasedSearch)
        );
    }, [patients, tick, search]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Prescriptions</CardTitle>
        <CardDescription>
          {pendingPrescriptions.length} prescription(s) waiting to be dispensed.
        </CardDescription>
        <div className="relative pt-2">
            <Search className="absolute left-2.5 top-4.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search by patient or medication..."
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
              <TableHead>Medication</TableHead>
              <TableHead>Dosage & Frequency</TableHead>
              <TableHead>Prescribing Doctor</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pendingPrescriptions.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">No matching pending prescriptions.</TableCell>
                </TableRow>
            ) : (
                pendingPrescriptions.map((prescription) => (
              <TableRow key={prescription.id}>
                <TableCell className="font-medium">{prescription.patient.name}</TableCell>
                <TableCell>{prescription.name}</TableCell>
                <TableCell>{prescription.dosage}, {prescription.frequency}</TableCell>
                <TableCell>{prescription.doctor.name}</TableCell>
                <TableCell className="text-right">
                    <DispenseDialog prescription={prescription} onDispense={forceUpdate} />
                </TableCell>
              </TableRow>
            )))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
