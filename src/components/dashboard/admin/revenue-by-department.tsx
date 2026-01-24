'use client';

import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface RevenueData {
  department: string;
  totalRevenue: number;
}

interface RevenueByDepartmentProps {
  revenueData: RevenueData[];
}

const chartConfig = {
  totalRevenue: {
    label: 'Revenue',
    color: 'hsl(var(--chart-2))',
  },
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
};


export function RevenueByDepartment({ revenueData }: RevenueByDepartmentProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue by Department</CardTitle>
        <CardDescription>Total revenue generated from each department.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <XAxis dataKey="department" tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
              <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} tickLine={false} axisLine={false} fontSize={12} />
              <Tooltip
                cursor={false}
                content={<ChartTooltipContent formatter={(value) => formatCurrency(value as number)} indicator="dot" />}
              />
              <Bar dataKey="totalRevenue" fill="var(--color-totalRevenue)" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
