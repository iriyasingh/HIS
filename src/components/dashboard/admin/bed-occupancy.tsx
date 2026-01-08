'use client';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from '@/components/ui/separator';
import type { Bed } from "@/lib/types";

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
      acc[bed.ward] = { total: 0, occupied: 0 };
    }
    acc[bed.ward].total++;
    if (bed.status === 'occupied') {
      acc[bed.ward].occupied++;
    }
    return acc;
  }, {} as Record<string, { total: number, occupied: number }>);

  return (
    <Card className="h-full">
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
        <div className="space-y-3">
            <h4 className="font-medium text-sm">Occupancy by Ward</h4>
            {Object.entries(wardData).map(([ward, stats]) => (
                <div key={ward}>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{ward}</span>
                        <span>{stats.occupied} / {stats.total}</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2.5">
                        <div className="bg-primary h-2.5 rounded-full" style={{ width: `${(stats.occupied / stats.total) * 100}%` }}></div>
                    </div>
                </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
