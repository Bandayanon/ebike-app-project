'use client';

import { useState } from 'react';
import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Bell, Zap, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from '@/components/ui/button';

const initialNotifications = [
    {
        id: 1,
        icon: Zap,
        title: "New promotion available!",
        description: "Get 20% off your next ride. Ends this Sunday.",
        time: "2h ago",
    },
    {
        id: 2,
        icon: Bell,
        title: "Station Update",
        description: "The station at Main St. is temporarily closed for maintenance.",
        time: "1d ago",
    }
];

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState(initialNotifications);

    const handleClearNotification = (id: number) => {
        setNotifications(notifications.filter(note => note.id !== id));
    };

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">Notifications</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-4">
            {notifications.length > 0 ? notifications.map((note) => (
                <Card key={note.id} className="relative">
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2 pr-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full">
                                <note.icon className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">{note.title}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground">{note.time}</p>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{note.description}</p>
                    </CardContent>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={() => handleClearNotification(note.id)}
                    >
                        <X className="w-4 h-4 text-muted-foreground" />
                        <span className="sr-only">Clear notification</span>
                    </Button>
                </Card>
            )) : (
                <div className="text-center text-muted-foreground py-16">
                    <p>No new notifications.</p>
                </div>
            )}
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
