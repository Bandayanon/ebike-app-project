'use client';

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

interface Announcement {
    id: string;
    title: string;
    description: string;
    createdAt: Timestamp;
}

export default function NotificationsPage() {
    const firestore = useFirestore();

    const announcementsQuery = useMemoFirebase(() => 
        query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')),
        [firestore]
    );

    const { data: announcements, isLoading } = useCollection<Announcement>(announcementsQuery);

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">Notifications</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-4">
            {isLoading ? (
                 <div className="text-center text-muted-foreground py-16">
                    <p>Loading announcements...</p>
                </div>
            ) : announcements && announcements.length > 0 ? announcements.map((note) => (
                <Card key={note.id} className="relative">
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full">
                                <Bell className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">{note.title}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {note.createdAt ? formatDistanceToNow(note.createdAt.toDate(), { addSuffix: true }) : '...'}
                        </p>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{note.description}</p>
                    </CardContent>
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
