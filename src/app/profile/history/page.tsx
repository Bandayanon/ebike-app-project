'use client';

import { useMemo } from 'react';
import { ChevronLeft, Clock, Bike, Info, Calendar } from "lucide-react";
import Link from "next/link";
import { collection, query, orderBy } from 'firebase/firestore';
import { formatDistanceToNow, format } from 'date-fns';

import { MobileShell } from "@/components/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';

interface Ride {
    id: string;
    bikeCode: string;
    startTime: { toDate: () => Date };
    endTime: { toDate: () => Date };
    durationInSeconds: number;
}

const formatDuration = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
};

export default function RideHistoryPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const ridesQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(collection(firestore, `users/${user.uid}/rides`), orderBy('endTime', 'desc'));
    }, [firestore, user]);

    const { data: rides, isLoading } = useCollection<Ride>(ridesQuery);

    const { accumulatedTime, bikesRidden } = useMemo(() => {
        if (!rides) return { accumulatedTime: "0h 0m", bikesRidden: 0 };
        
        const totalSeconds = rides.reduce((acc, ride) => acc + ride.durationInSeconds, 0);
        
        return {
            accumulatedTime: formatDuration(totalSeconds),
            bikesRidden: rides.length,
        };
    }, [rides]);

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b flex items-center gap-4">
            <Link href="/profile" className="p-2 -m-2">
                <ChevronLeft className="w-6 h-6" />
                <span className="sr-only">Back to Profile</span>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Ride History</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Your Stats</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <div className="p-3 bg-primary/10 rounded-lg inline-block mb-2">
                            <Clock className="w-7 h-7 text-primary" />
                        </div>
                        <p className="text-2xl font-bold">{accumulatedTime}</p>
                        <p className="text-sm text-muted-foreground">Total Time</p>
                    </div>
                    <div>
                        <div className="p-3 bg-primary/10 rounded-lg inline-block mb-2">
                            <Bike className="w-7 h-7 text-primary" />
                        </div>
                        <p className="text-2xl font-bold">{bikesRidden}</p>
                        <p className="text-sm text-muted-foreground">Total Rides</p>
                    </div>
                </CardContent>
            </Card>

            <Separator />

            <h2 className="text-lg font-semibold">Recent Rides</h2>
            
            {isLoading && <p className="text-center text-muted-foreground">Loading ride history...</p>}

            {!isLoading && (!rides || rides.length === 0) && (
                <div className="text-center text-muted-foreground space-y-4 py-8">
                    <Info className="w-12 h-12 mx-auto text-muted-foreground/50" />
                    <div>
                        <h3 className="text-lg font-semibold text-foreground">No Rides Yet</h3>
                        <p className="text-sm">Your past rides will appear here once you've completed a journey.</p>
                    </div>
                </div>
            )}
            
            {!isLoading && rides && rides.length > 0 && (
                <div className="space-y-4">
                    {rides.map(ride => (
                        <Card key={ride.id}>
                            <CardContent className="p-4 flex items-center space-x-4">
                               <div className="p-3 bg-muted rounded-full">
                                    <Bike className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <div className="flex-grow">
                                    <p className="font-semibold">Bike <span className="font-mono">{ride.bikeCode}</span></p>
                                    <p className="text-sm text-muted-foreground">
                                        {format(ride.endTime.toDate(), 'MMMM d, yyyy')}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">{formatDuration(ride.durationInSeconds)}</p>
                                     <p className="text-sm text-muted-foreground">
                                        {formatDistanceToNow(ride.endTime.toDate(), { addSuffix: true })}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </main>
      </div>
    </MobileShell>
  );
}
