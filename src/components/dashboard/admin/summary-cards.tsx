import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BedDouble, Stethoscope, HeartPulse } from 'lucide-react';

interface SummaryCardsProps {
  totalPatients: number;
  admittedPatients: number;
  doctors: number;
  nurses: number;
}

export function SummaryCards({ totalPatients, admittedPatients, doctors, nurses }: SummaryCardsProps) {
  const cardData = [
    { title: "Total Patients", value: totalPatients, icon: Users, color: "text-sky-500", changeText: "+3 since last week" },
    { title: "Admitted Patients", value: admittedPatients, icon: BedDouble, color: "text-red-500", changeText: "-1 from yesterday" },
    { title: "Doctors", value: doctors, icon: Stethoscope, color: "text-green-500", changeText: "All hands on deck" },
    { title: "Nurses", value: nurses, icon: HeartPulse, color: "text-purple-500", changeText: "Fully staffed" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cardData.map((card) => (
        <Card key={card.title} className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-5 w-5 ${card.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.changeText}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
