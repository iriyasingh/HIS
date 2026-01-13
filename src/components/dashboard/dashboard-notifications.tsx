'use client';

import Link from 'next/link';
import { useNotifications } from '@/context/notification-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { X, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function DashboardNotifications() {
  const { notifications, markAsRead } = useNotifications();
  const unreadNotifications = notifications.filter(n => !n.read);

  if (unreadNotifications.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {unreadNotifications.map(notification => (
        <Alert key={notification.id} className="flex items-start justify-between gap-4">
          <AlertCircle className="h-5 w-5 mt-1" />
          <div className="flex-1">
            <AlertTitle>Patient Chart Update</AlertTitle>
            <AlertDescription>
                <Link href={`/doctor/patients/${notification.patientId}`} className="hover:underline">
                    {notification.message}
                </Link>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
              </p>
            </AlertDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => markAsRead(notification.id)}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Dismiss</span>
          </Button>
        </Alert>
      ))}
    </div>
  );
}
