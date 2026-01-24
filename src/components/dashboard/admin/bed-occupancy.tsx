'use client';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from '@/components/ui/separator';
import type { Bed } from "@/lib/types";
import { Progress } from "@/components/ui/progress";

const COLORS = {
  occupied: '#ef4444', // red-500
  available: '#22c55e', // green-500
  maintenance: '#f97316', // orange-500
};

export function BedOccupancy({ beds }: { beds: Bed[] }) {
  const totalBeds = beds.length;
  const occupied = beds.filter(b => b.status === 'occupied').length;
  const available = beds.filter(b => b.status === 'available').length;
  const maintenance = beds.filter(b => b.status === 'maintenance').length;

  const data = [
    { name: 'Occupied', value: occupied },
    { name: 'Available', value: available },
    { name: 'Maintenance', value: maintenance },
  ];

  const wardData = beds.reduce((acc, bed) => {
    if (!acc[bed.ward]) {
      acc[bed.ward] = { total: 0, occupied: 0, available: 0, maintenance: 0 };
    }
    acc[bed.ward].total++;
    if (bed.status === 'occupied') {
      acc[bed.ward].occupied++;
    } else if (bed.status === 'available') {
      acc[bed.ward].available++;
    } else if (bed.status === 'maintenance') {
      acc[bed.ward].maintenance++;
    }
    return acc;
  }, {} as Record<string, { total: number, occupied: number, available: number, maintenance: number }>);

  return (
    <>
      <CardHeader>
        <CardTitle>Bed Occupancy</CardTitle>
        <CardDescription>Total Beds: {totalBeds}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" outerRadius={60} fill="#8884d8" dataKey="value" labelLine={false} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name.toLowerCase() as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value} Beds`, name]}/>
              <Legend iconSize={10} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <Separator />
        <div className="space-y-4">
            <h4 className="font-medium text-sm">Occupancy by Ward</h4>
            {Object.entries(wardData).map(([ward, stats]) => (
                <div key={ward} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
                    <div className="flex justify-between items-center text-sm">
                        <span className="font-semibold">{ward}</span>
                        <span className="text-muted-foreground font-medium">{stats.occupied} / {stats.total} Occupied</span>
                    </div>
                    <Progress value={(stats.occupied / stats.total) * 100} className="h-2 [&>div]:bg-destructive" />
                     <div className="flex flex-wrap justify-start items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-destructive" />
                            <span>Occupied: {stats.occupied}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                           <span className="h-2 w-2 rounded-full bg-green-500" />
                           <span>Available: {stats.available}</span>
                        </div>
                        {stats.maintenance > 0 && (
                            <div className="flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-orange-500" />
                                <span>Maintenance: {stats.maintenance}</span>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </CardContent>
    </>
  );
}
