'use client';

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Bell, X } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, Timestamp, doc } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface Announcement {
    id: string;
    title: string;
    description: string;
    createdAt: Timestamp;
}

export default function NotificationsPage() {
    const firestore = useFirestore();
    const { toast } = useToast();

    const announcementsQuery = useMemoFirebase(() => 
        query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')),
        [firestore]
    );

    const { data: announcements, isLoading } = useCollection<Announcement>(announcementsQuery);

    const handleClearNotification = (id: string, title: string) => {
        const announcementDoc = doc(firestore, 'announcements', id);
        deleteDocumentNonBlocking(announcementDoc);
        toast({
            title: 'Notification Cleared',
            description: `The announcement "${title}" has been dismissed.`,
        });
    };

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
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2 pr-10">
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
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={() => handleClearNotification(note.id, note.title)}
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
