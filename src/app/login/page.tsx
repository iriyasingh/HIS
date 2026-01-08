'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Hospital } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Icons } from '@/components/icons';
import type { UserRole } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = React.useState<UserRole | ''>('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (role) {
      router.push(`/${role.toLowerCase()}/dashboard`);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <Card className="shadow-2xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icons.logo className="h-8 w-8" />
            </div>
            <CardTitle className="font-headline text-3xl">MediTrack Pro</CardTitle>
            <CardDescription>
              Hospital Information System Prototype
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="role-select">Select Your Role</Label>
                <Select
                  onValueChange={(value) => setRole(value as UserRole)}
                  value={role}
                >
                  <SelectTrigger id="role-select" className="w-full">
                    <SelectValue placeholder="Select a role to sign in..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Doctor">Doctor</SelectItem>
                    <SelectItem value="Nurse">Nurse</SelectItem>
                    <SelectItem value="Patient">Patient</SelectItem>
                    <SelectItem value="Labs">Labs / Radiology</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={!role}>
                Sign In
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          This is a prototype. No real authentication is implemented.
        </p>
      </div>
    </main>
  );
}
