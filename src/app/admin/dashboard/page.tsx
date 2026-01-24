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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DollarSign } from 'lucide-react';
import { RevenueByDepartment } from '@/components/dashboard/admin/revenue-by-department';
import { BedOccupancy } from '@/components/dashboard/admin/bed-occupancy';

const DepartmentDashboard = ({ department, patients, beds, users }: { department: string, patients: Patient[], beds: Bed[], users: User[] }) => {
    const departmentPatients = patients.filter(p => p.department === department);
    const admittedPatients = departmentPatients.filter(p => !p.dischargeDate);
    
    const doctorIds = new Set(departmentPatients.map(p => p.assignedDoctorId));
    const departmentStaff = users.filter(u => u.role === 'Doctor' && doctorIds.has(u.id));

    const departmentPatientIds = new Set(departmentPatients.map(p => p.id));
    const departmentBedIds = new Set(beds.filter(b => b.patientId && departmentPatientIds.has(b.patientId)).map(b => b.id));

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const revenuePatients = departmentPatients.filter(p => {
        const admissionDate = new Date(p.admissionDate);
        return admissionDate >= sixMonthsAgo;
    });

    const totalRevenue = revenuePatients.reduce((acc, p) => acc + p.billingSummary.total, 0);
    const totalPaid = revenuePatients.reduce((acc, p) => acc + p.billingSummary.paid, 0);
    const totalDue = revenuePatients.reduce((acc, p) => acc + p.billingSummary.due, 0);
    const averageBill = revenuePatients.length > 0 ? totalRevenue / revenuePatients.length : 0;


    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value);
    };

    const admissionsLast30Days = Array(30).fill(0).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return { date: d.toISOString().split('T')[0], count: 0 };
    }).reverse();

    departmentPatients.forEach(p => {
        const admissionDate = new Date(p.admissionDate);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        if (admissionDate >= thirtyDaysAgo) {
            const dateString = p.admissionDate;
            const matchingDay = admissionsLast30Days.find(d => d.date === dateString);
            if (matchingDay) {
                matchingDay.count++;
            }
        }
    });

    const dynamicAdmissionsChartData = admissionsLast30Days.map(d => {
        const date = new Date(d.date);
        const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
        return {
            day: adjustedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            admissions: d.count
        };
    });


    return (
        <Tabs defaultValue="overview" className="w-full flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="revenue">Revenue</TabsTrigger>
                <TabsTrigger value="staff">Staff</TabsTrigger>
                <TabsTrigger value="beds">Bed Usage</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4 flex flex-1 flex-col gap-8">
                <SummaryCards
                    totalPatients={departmentPatients.length}
                    admittedPatients={admittedPatients.length}
                    doctors={departmentStaff.length}
                    nurses={0} // Nurse data per department is not directly available
                />
                 <div className="grid flex-1 gap-8 lg:grid-cols-3">
                    <div className="flex lg:col-span-2">
                        <AdmissionsTable patients={admittedPatients} />
                    </div>
                    <div className="flex lg:col-span-1">
                       <AdmissionsChart data={dynamicAdmissionsChartData} />
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="revenue" className="mt-4 space-y-8 flex-1">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                            <p className="text-xs text-muted-foreground">From {revenuePatients.length} patients in last 6 months</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-500">{formatCurrency(totalPaid)}</div>
                            <p className="text-xs text-muted-foreground">
                                {totalRevenue > 0 ? ((totalPaid/totalRevenue)*100).toFixed(0) : 0}% of total billed in last 6 months
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Due</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-destructive">{formatCurrency(totalDue)}</div>
                            <p className="text-xs text-muted-foreground">Remaining balance from last 6 months</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Average Bill</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(averageBill)}</div>
                            <p className="text-xs text-muted-foreground">per patient in last 6 months</p>
                        </CardContent>
                    </Card>
                </div>
                <Card className="flex-1 flex flex-col">
                    <CardHeader>
                        <CardTitle>Patient Revenue Breakdown</CardTitle>
                        <CardDescription>
                            Detailed billing summary for patients admitted in the last 6 months in the {department} department.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Patient</TableHead>
                                    <TableHead className="text-right">Total Billed</TableHead>
                                    <TableHead className="text-right">Paid</TableHead>
                                    <TableHead className="text-right">Due</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {revenuePatients.map((patient) => (
                                    <TableRow key={patient.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar>
                                                    <AvatarImage src={patient.avatarUrl} alt={patient.name} data-ai-hint="person face" />
                                                    <AvatarFallback>{patient.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium">{patient.name}</div>
                                                    <div className="text-sm text-muted-foreground">ID: {patient.id}</div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium">{formatCurrency(patient.billingSummary.total)}</TableCell>
                                        <TableCell className="text-right text-green-500">{formatCurrency(patient.billingSummary.paid)}</TableCell>
                                        <TableCell className="text-right text-destructive">{formatCurrency(patient.billingSummary.due)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="staff" className="mt-4 flex flex-col flex-1">
                <StaffTable staff={departmentStaff} />
            </TabsContent>
            <TabsContent value="beds" className="mt-4 flex flex-col flex-1">
                 <BedManagementTable beds={beds} highlightedBedIds={departmentBedIds} />
            </TabsContent>
        </Tabs>
    );
};

export default function AdminDashboardPage() {
    const departments = [...new Set(patients.map(p => p.department))].filter(Boolean).sort() as string[];
    
    // Consolidated data
    const totalPatients = patients.length;
    const admittedPatientsCount = patients.filter(p => !p.dischargeDate).length;
    const totalDoctors = users.filter(u => u.role === 'Doctor').length;
    const totalNurses = users.filter(u => u.role === 'Nurse').length;

    const revenueByDept = departments.map(dept => {
        const deptPatients = patients.filter(p => p.department === dept);
        const totalRevenue = deptPatients.reduce((acc, p) => acc + p.billingSummary.total, 0);
        return { department: dept, totalRevenue };
    });

    return (
        <DashboardLayout>
            <div className="flex h-full flex-col gap-8">
                <div>
                    <h1 className="font-headline text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">
                        A consolidated and department-wise overview of Drishya360 hospital status.
                    </p>
                </div>
                
                <Tabs defaultValue="consolidated" className="flex w-full flex-1 flex-col">
                    <TabsList className="flex-wrap h-auto">
                        <TabsTrigger key="consolidated" value="consolidated">Consolidated</TabsTrigger>
                        {departments.map(dept => (
                            <TabsTrigger key={dept} value={dept}>{dept}</TabsTrigger>
                        ))}
                    </TabsList>
                    
                     <TabsContent key="consolidated" value="consolidated" className="mt-4 flex flex-1 flex-col gap-8">
                        <SummaryCards 
                            totalPatients={totalPatients}
                            admittedPatients={admittedPatientsCount}
                            doctors={totalDoctors}
                            nurses={totalNurses}
                        />
                        <div className="grid gap-8 lg:grid-cols-3">
                            <div className="lg:col-span-2">
                                <RevenueByDepartment revenueData={revenueByDept} />
                            </div>
                            <Card className="lg:col-span-1">
                                <BedOccupancy beds={beds} />
                            </Card>
                        </div>
                        <StaffTable staff={users as User[]} />
                    </TabsContent>

                    {departments.map(dept => (
                         <TabsContent key={dept} value={dept} className="mt-4 flex-1">
                             <DepartmentDashboard department={dept} patients={patients} beds={beds} users={users as User[]} />
                         </TabsContent>
                    ))}
                </Tabs>
            </div>
        </DashboardLayout>
    );
}
