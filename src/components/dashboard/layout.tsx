'use client';
import * as React from 'react';
import { usePathname } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { getMockUser, users } from '@/lib/data';
import type { User, UserRole } from '@/lib/types';
import { DashboardHeader } from './header';
import { SidebarNav } from './sidebar-nav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const role = (pathname.split('/')[1] || 'patient') as UserRole;
  const user = getMockUser(role.charAt(0).toUpperCase() + role.slice(1) as UserRole) || users[0];

  return (
    <SidebarProvider>
      <div className="relative min-h-screen">
        <Sidebar>
          <SidebarNav user={user} />
        </Sidebar>
        <SidebarInset>
          <div className="flex flex-1 flex-col">
            <DashboardHeader user={user} />
            <main className="flex flex-1 flex-col p-4 md:p-6 lg:p-8">
                {children}
            </main>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
