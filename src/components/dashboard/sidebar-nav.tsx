'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  BedDouble,
  Stethoscope,
  FlaskConical,
  FileText,
  HeartPulse,
  LogOut,
  Shield,
  UserPlus,
  Package,
  Handshake,
  DollarSign,
} from 'lucide-react';

import {
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Icons } from '@/components/icons';
import type { User, UserRole } from '@/lib/types';

const navItems: Record<string, any> = {
  Admin: {
    'Management': [
      { href: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/admin/revenue', icon: DollarSign, label: 'Revenue' },
      { href: '/admin/register-patient', icon: UserPlus, label: 'Register Patient' },
      { href: '/admin/staff', icon: Users, label: 'Staff Management' },
      { href: '/admin/beds', icon: BedDouble, label: 'Bed Management' },
    ],
    'Wards': [
      { href: '/doctor/wards/icu', icon: HeartPulse, label: 'ICU Ward' },
      { href: '/doctor/wards/general', icon: BedDouble, label: 'General Ward' },
      { href: '/doctor/wards/private', icon: BedDouble, label: 'Private Ward' },
    ]
  },
  Registration: {
    'Workflow': [
      { href: '/registration/dashboard', icon: UserPlus, label: 'Register Patient' },
    ],
    'Resources': [
      { href: '/registration/beds', icon: BedDouble, label: 'Bed Status' },
    ]
  },
  Doctor: {
    Overview: [
      { href: '/doctor/dashboard', icon: LayoutDashboard, label: 'My Patients' },
      { href: '/doctor/all-patients', icon: Users, label: 'All Patients' },
    ],
    Wards: [
      { href: '/doctor/wards/icu', icon: HeartPulse, label: 'ICU Ward' },
      { href: '/doctor/wards/general', icon: BedDouble, label: 'General Ward' },
      { href: '/doctor/wards/private', icon: BedDouble, label: 'Private Ward' },
    ],
  },
  Nurse: {
    'Overview': [
      { href: '/nurse/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/nurse/dashboard/all-patients', icon: Users, label: 'All Patients' },
      { href: '/nurse/shift-handover', icon: Handshake, label: 'Shift Handover' },
    ],
    'Wards': [
      { href: '/doctor/wards/icu', icon: HeartPulse, label: 'ICU Ward' },
      { href: '/doctor/wards/general', icon: BedDouble, label: 'General Ward' },
      { href: '/doctor/wards/private', icon: BedDouble, label: 'Private Ward' },
    ]
  },
  Patient: [
    { href: '/patient/dashboard', icon: LayoutDashboard, label: 'My Dashboard' },
    { href: '#', icon: FileText, label: 'My Records' },
  ],
  Labs: [
    { href: '/labs/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/labs/dashboard', icon: FlaskConical, label: 'Upload Report' },
  ],
  Insurance: [
    { href: '/insurance/dashboard', icon: Shield, label: 'Claims Overview' },
  ],
  Pharmacy: {
    'Workflow': [
      { href: '/pharmacy/dashboard', icon: LayoutDashboard, label: 'Prescription Queue' },
    ],
    'Management': [
      { href: '/pharmacy/inventory', icon: Package, label: 'Inventory' },
    ]
  }
};

export function SidebarNav({ user }: { user: User }) {
  const pathname = usePathname();
  const roleNavItems = navItems[user.role] || [];

  const renderNavItems = (items: { href: string; icon: React.ElementType; label: string }[]) => {
    return items.map((item) => (
      <SidebarMenuItem key={item.label}>
        <Link href={item.href}>
          <SidebarMenuButton
            isActive={pathname === item.href}
            tooltip={item.label}
          >
            <item.icon />
            <span>{item.label}</span>
          </SidebarMenuButton>
        </Link>
      </SidebarMenuItem>
    ));
  };


  return (
    <>
      <SidebarHeader>
        <Link href="/" className="flex items-center gap-2">
          <Icons.logo className="h-7 w-7 text-primary" />
          <span className="font-headline text-lg font-semibold text-primary">
            Drishya360
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {Array.isArray(roleNavItems) ? (
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              {renderNavItems(roleNavItems)}
            </SidebarGroup>
          ) : (
            Object.entries(roleNavItems as Record<string, { href: string; icon: React.ElementType; label: string }[]>).map(([groupLabel, items]) => (
              <SidebarGroup key={groupLabel}>
                <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
                {renderNavItems(items)}
              </SidebarGroup>
            ))
          )}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
          <Link href="/login">
            <SidebarMenuButton tooltip="Log Out">
              <LogOut />
              <span>Log Out</span>
            </SidebarMenuButton>
          </Link>

          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
