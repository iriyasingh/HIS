import DashboardLayout from '@/components/dashboard/layout';
import { InventoryManagement } from '@/components/dashboard/pharmacy/inventory-management';
import { pharmacyInventory } from '@/lib/data';

export default function InventoryPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-headline text-3xl font-bold tracking-tight">Pharmacy Inventory</h1>
          <p className="text-muted-foreground">
            Manage medication stock, batch numbers, and expiry dates.
          </p>
        </div>
        <InventoryManagement initialInventory={pharmacyInventory} />
      </div>
    </DashboardLayout>
  );
}
