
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from "@/lib/utils";
import { differenceInDays, format, parseISO } from 'date-fns';
import type { PharmacyInventoryItem } from '@/lib/types';
import { pharmacyInventory } from '@/lib/data';
import { Search } from 'lucide-react';

function AddInventoryItemDialog({ onAddItem }: { onAddItem: (item: PharmacyInventoryItem) => void }) {
    const { toast } = useToast();
    const [medicationName, setMedicationName] = React.useState('');
    const [batchNumber, setBatchNumber] = React.useState('');
    const [expiryDate, setExpiryDate] = React.useState('');
    const [quantity, setQuantity] = React.useState(0);
    const [supplier, setSupplier] = React.useState('');
    const [open, setOpen] = React.useState(false);

    const handleSave = () => {
        if (!medicationName || !batchNumber || !expiryDate || !quantity) {
            toast({ variant: 'destructive', title: 'Missing fields', description: 'Please fill out all required fields.' });
            return;
        }

        const newItem: PharmacyInventoryItem = {
            id: `inv-${Date.now()}`,
            medicationName,
            batchNumber,
            expiryDate,
            quantity,
            supplier,
        };
        onAddItem(newItem);
        toast({ title: 'Item Added', description: `${medicationName} has been added to inventory.` });
        setOpen(false); // Close dialog on save
    }
    
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>Add New Item</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Inventory Item</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="med-name" className="text-right">Medication</Label>
                        <Input id="med-name" value={medicationName} onChange={e => setMedicationName(e.target.value)} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="batch" className="text-right">Batch No.</Label>
                        <Input id="batch" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="expiry" className="text-right">Expiry Date</Label>
                        <Input id="expiry" type="date" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="quantity" className="text-right">Quantity</Label>
                        <Input id="quantity" type="number" value={quantity} onChange={e => setQuantity(Number(e.target.value))} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="supplier" className="text-right">Supplier</Label>
                        <Input id="supplier" value={supplier} onChange={e => setSupplier(e.target.value)} className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button onClick={handleSave}>Save Item</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export function InventoryManagement({ initialInventory }: { initialInventory: PharmacyInventoryItem[] }) {
  const [inventory, setInventory] = React.useState(initialInventory);
  const [search, setSearch] = React.useState('');

  const filteredInventory = React.useMemo(() => {
    const lowercasedSearch = search.toLowerCase();
    if (!lowercasedSearch) return inventory;
    return inventory.filter(item => 
        item.medicationName.toLowerCase().includes(lowercasedSearch) ||
        item.batchNumber.toLowerCase().includes(lowercasedSearch) ||
        item.supplier.toLowerCase().includes(lowercasedSearch)
    );
  }, [inventory, search]);
  
  const sortedInventory = React.useMemo(() => {
    return [...filteredInventory].sort((a, b) => differenceInDays(new Date(a.expiryDate), new Date()) - differenceInDays(new Date(b.expiryDate), new Date()));
  }, [filteredInventory]);

  const getExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    // make sure date is parsed correctly even if it's just YYYY-MM-DD
    const expDate = new Date(expiryDate);
    const daysUntilExpiry = differenceInDays(expDate, today);

    if (daysUntilExpiry < 0) {
      return { label: 'Expired', variant: 'destructive' as const, className: '' };
    }
    if (daysUntilExpiry <= 60) {
      return { label: 'Expires Soon', variant: 'secondary' as const, className: 'bg-orange-400 text-black hover:bg-orange-500' };
    }
    return { label: 'OK', variant: 'default' as const, className: 'bg-green-500 hover:bg-green-600' };
  };

  const handleAddItem = (item: PharmacyInventoryItem) => {
    pharmacyInventory.push(item);
    setInventory([...pharmacyInventory]);
  }


  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
                <CardTitle>Inventory List</CardTitle>
                <CardDescription>
                  {`Showing ${sortedInventory.length} of ${inventory.length} items.`}
                </CardDescription>
            </div>
            <AddInventoryItemDialog onAddItem={handleAddItem} />
        </div>
        <div className="relative pt-4">
            <Search className="absolute left-2.5 top-6.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search by medication, batch, or supplier..."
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
              <TableHead>Medication</TableHead>
              <TableHead>Batch Number</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedInventory.map((item) => {
              const status = getExpiryStatus(item.expiryDate);
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.medicationName}</TableCell>
                  <TableCell>{item.batchNumber}</TableCell>
                  <TableCell>{format(new Date(item.expiryDate), 'MM/dd/yyyy')}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{item.supplier}</TableCell>
                  <TableCell>
                    <Badge variant={status.variant} className={cn(status.className)}>
                        {status.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
