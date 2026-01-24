'use client';

import { TrendingUp } from 'lucide-react';
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const chartConfig = {
  admissions: {
    label: 'Admissions',
    color: 'hsl(var(--primary))',
  },
};

export function AdmissionsChart({ data }: { data: { day: string; admissions: number }[] }) {
  const totalAdmissions = data.reduce((acc, curr) => acc + curr.admissions, 0);

  return (
    <Card className="flex flex-1 flex-col">
      <CardHeader>
        <CardTitle>Admissions This Month</CardTitle>
        <CardDescription>
          {totalAdmissions} patient admissions in the last 30 days.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.split(' ')[1]}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Line
              dataKey="admissions"
              type="natural"
              stroke="var(--color-admissions)"
              strokeWidth={2}
              dot={{
                fill: 'var(--color-admissions)',
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 font-medium leading-none">
              Trending up by 5.2% this month <TrendingUp className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2 leading-none text-muted-foreground">
              Showing data for the last 30 days
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
