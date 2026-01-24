'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Icons } from '@/components/icons';
import { users } from '@/lib/data';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');

  const handleLogin = () => {
    if (!email) {
      setError('Please enter an email address.');
      return;
    }

    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      setError('No user found with that email address. Please use one of the example emails.');
      return;
    }

    // In a real app, you'd also check the password.
    // For this prototype, we'll just log the user in.
    
    setError('');
    const path = `/${user.role.toLowerCase()}/dashboard`;
    router.push(path);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
           <div className="flex justify-center items-center mb-4">
            <Icons.logo className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="font-headline text-2xl">Drishya360</CardTitle>
          <CardDescription>Enter your credentials to sign in</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="e.g., e.reed@medtrack.pro"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button onClick={handleLogin} className="w-full">
              Sign In
            </Button>
            <div className="text-center text-xs text-muted-foreground pt-2 border-t">
                <p className="font-bold mb-1">Example Users:</p>
                <p><span className="font-semibold">Admin:</span> a.carter@medtrack.pro</p>
                <p><span className="font-semibold">Registration:</span> g.davis@medtrack.pro</p>
                <p><span className="font-semibold">Doctor:</span> e.reed@medtrack.pro</p>
                <p><span className="font-semibold">Nurse:</span> c.bennett@medtrack.pro</p>
                <p><span className="font-semibold">Labs:</span> s.khan@medtrack.pro</p>
                <p><span className="font-semibold">Pharmacy:</span> f.miller@medtrack.pro</p>
                <p><span className="font-semibold">Patient:</span> liam.g@example.com</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
