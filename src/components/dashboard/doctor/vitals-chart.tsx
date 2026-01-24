'use client';

import { Line, LineChart, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { VitalSign } from '@/lib/types';

interface SingleVitalChartProps {
    vitals: VitalSign[];
    dataKey: keyof VitalSign;
    label: string;
    color: string;
    unit: string;
}

function SingleVitalChart({ vitals, dataKey, label, color, unit }: SingleVitalChartProps) {
    const chartData = vitals.map(v => ({
        timestamp: format(new Date(v.timestamp), 'h:mm a'),
        value: v[dataKey],
    })).reverse();

    return (
        <div>
            <h4 className="text-sm font-semibold mb-2">{label}</h4>
            <div className="h-40 w-full">
                <ChartContainer config={{ value: { label, color } }}>
                    <ResponsiveContainer>
                        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: -10 }}>
                            <XAxis dataKey="timestamp" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} />
                            <YAxis dataKey="value" domain={['dataMin - 2', 'dataMax + 2']} tickLine={false} axisLine={false} tickMargin={5} fontSize={10} />
                            <Tooltip content={<ChartTooltipContent indicator="dot" formatter={(value) => `${value} ${unit}`} />} />
                            <Line dataKey="value" type="monotone" stroke={`var(--color-value)`} strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </div>
        </div>
    )
}


export function VitalsChart({ vitals }: { vitals: VitalSign[] }) {
  if (!vitals || vitals.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Vitals Trend</CardTitle>
                <CardDescription>No vital signs have been recorded for this patient yet.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-48">
                <p className="text-muted-foreground">No data to display.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Vitals Trend</CardTitle>
        <CardDescription>
          Showing recent patient vital signs.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <SingleVitalChart vitals={vitals} dataKey="heartRate" label="Heart Rate" color="hsl(var(--chart-1))" unit="bpm" />
        <SingleVitalChart vitals={vitals} dataKey="temperature" label="Temperature" color="hsl(var(--chart-2))" unit="°C" />
        <SingleVitalChart vitals={vitals} dataKey="oxygenSaturation" label="Oxygen Saturation" color="hsl(var(--chart-3))" unit="%" />
        <SingleVitalChart vitals={vitals} dataKey="respiratoryRate" label="Respiratory Rate" color="hsl(var(--chart-4))" unit="breaths/min" />
      </CardContent>
    </Card>
  );
}
