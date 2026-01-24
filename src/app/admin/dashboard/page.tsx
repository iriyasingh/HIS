'use client';

import * as React from 'react';
import DashboardLayout from '@/components/dashboard/layout';
import { SummaryCards } from '@/components/dashboard/admin/summary-cards';
import { AdmissionsTable } from '@/components/dashboard/admin/admissions-table';
import { AdmissionsChart } from '@/components/dashboard/admin/admissions-chart';
import { StaffTable } from '@/components/dashboard/admin/staff-table';
import { BedManagementTable } from '@/components/dashboard/admin/bed-management-table';
import { patients, beds, users } from '@/lib/data';
import type { User, Patient, Bed } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const DepartmentDashboard = ({ department, patients, beds, users }: { department: string, patients: Patient[], beds: Bed[], users: User[] }) => {
    const departmentPatients = patients.filter(p => p.department === department);
    const admittedPatients = departmentPatients.filter(p => !p.dischargeDate);
    
    const doctorIds = new Set(departmentPatients.map(p => p.assignedDoctorId));
    const departmentStaff = users.filter(u => u.role === 'Doctor' && doctorIds.has(u.id));

    const departmentPatientIds = new Set(departmentPatients.map(p => p.id));
    const departmentBedIds = new Set(beds.filter(b => b.patientId && departmentPatientIds.has(b.patientId)).map(b => b.id));

    const totalRevenue = departmentPatients.reduce((acc, p) => acc + p.billingSummary.total, 0);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value);
    };

    const admissionsLast7Days = Array(7).fill(0).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return { date: d.toISOString().split('T')[0], count: 0 };
    }).reverse();

    const dayNameMapping = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    admittedPatients.forEach(p => {
        const admissionDate = new Date(p.admissionDate);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        if (admissionDate >= sevenDaysAgo) {
            const dateString = p.admissionDate;
            const matchingDay = admissionsLast7Days.find(d => d.date === dateString);
            if (matchingDay) {
                matchingDay.count++;
            }
        }
    });
     const dynamicAdmissionsChartData = admissionsLast7Days.map(d => {
        const date = new Date(d.date);
        const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
        return {
            day: dayNameMapping[adjustedDate.getDay()],
            admissions: d.count
        };
    });


    return (
        <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="revenue">Revenue</TabsTrigger>
                <TabsTrigger value="staff">Staff</TabsTrigger>
                <TabsTrigger value="beds">Bed Usage</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4 space-y-8">
                <SummaryCards
                    totalPatients={departmentPatients.length}
                    admittedPatients={admittedPatients.length}
                    doctors={departmentStaff.length}
                    nurses={0} // Nurse data per department is not directly available
                />
                 <div className="grid gap-8 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <AdmissionsTable patients={admittedPatients} />
                    </div>
                    <div className="lg:col-span-1 grid gap-8">
                       <AdmissionsChart data={dynamicAdmissionsChartData} />
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="revenue" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Total Department Revenue</CardTitle>
                        <CardDescription>The total billed amount for all patients in the {department} department.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{formatCurrency(totalRevenue)}</p>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="staff" className="mt-4">
                <StaffTable staff={departmentStaff} />
            </TabsContent>
            <TabsContent value="beds" className="mt-4">
                 <BedManagementTable beds={beds} highlightedBedIds={departmentBedIds} />
            </TabsContent>
        </Tabs>
    );
};

export default function AdminDashboardPage() {
    const departments = [...new Set(patients.map(p => p.department))].filter(Boolean).sort() as string[];

    return (
        <DashboardLayout>
            <div className="space-y-8">
                <div>
                    <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">
                        A department-wise overview of Drishya360 hospital status.
                    </p>
                </div>
                
                <Tabs defaultValue={departments[0]} className="w-full">
                    <TabsList className="flex-wrap h-auto">
                        {departments.map(dept => (
                            <TabsTrigger key={dept} value={dept}>{dept}</TabsTrigger>
                        ))}
                    </TabsList>
                    
                    {departments.map(dept => (
                         <TabsContent key={dept} value={dept} className="mt-4">
                             <DepartmentDashboard department={dept} patients={patients} beds={beds} users={users as User[]} />
                         </TabsContent>
                    ))}
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
