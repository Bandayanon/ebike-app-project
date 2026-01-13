'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, Timestamp, doc } from 'firebase/firestore';
import { Bike, Timer, Wallet, Zap } from 'lucide-react';
import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { Progress } from '@/components/ui/progress';

interface ActiveRide {
    id: string;
    bikeCode: string;
    startTime: Timestamp;
    paidDuration: number; // in minutes
}

const RideTimer = ({ startTime, paidDuration }: { startTime: Timestamp, paidDuration: number }) => {
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    useEffect(() => {
        const start = startTime.toDate().getTime();
        const interval = setInterval(() => {
            const now = Date.now();
            setElapsedSeconds(Math.floor((now - start) / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, [startTime]);

    const formatTime = (totalSeconds: number) => {
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const remainingMinutes = Math.max(0, paidDuration - Math.floor(elapsedSeconds / 60));
    const progress = (remainingMinutes / paidDuration) * 100;

    return (
        <div className="space-y-4 text-center">
            <div>
                <p className="text-sm text-muted-foreground">Time Remaining</p>
                <p className="text-3xl font-bold">{Math.ceil(remainingMinutes)} min</p>
                <Progress value={progress} className="h-2 mt-2" />
            </div>
            <div>
                <p className="text-sm text-muted-foreground">Ride Duration</p>
                <p className="text-5xl font-mono font-bold tracking-tighter">
                    {formatTime(elapsedSeconds)}
                </p>
            </div>
        </div>
    );
};

export default function RidePage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    const activeRideQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, 'bikes'),
            where('currentUserId', '==', user.uid),
            where('status', '==', 'in_use')
        );
    }, [firestore, user]);

    const { data: activeBikes, isLoading: isRideLoading } = useCollection<ActiveRide>(activeRideQuery);
    
    const activeRide = activeBikes?.[0];

    const handleEndRide = () => {
        // TODO: Implement logic to end the ride
        // 1. Update bike status to 'available'
        // 2. Clear currentUserId from the bike document
        // 3. Calculate final cost and deduct from wallet
        // 4. Navigate to a ride summary page or back home
        console.log("Ride ended");
    };

    if (isUserLoading || isRideLoading) {
        return (
            <MobileShell>
                <div className="flex h-full w-full items-center justify-center"><p>Loading your ride...</p></div>
                <BottomNav />
            </MobileShell>
        );
    }
    
    return (
        <MobileShell>
            <div className="relative h-full w-full flex flex-col">
                <header className="p-4 pt-8 border-b">
                    <h1 className="text-2xl font-bold text-center text-foreground">
                        {activeRide ? "You're Riding" : "My Bike"}
                    </h1>
                </header>

                <main className="flex-grow flex flex-col items-center justify-center p-4 space-y-4">
                    {activeRide ? (
                        <Card className="w-full max-w-sm text-center">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-center gap-3">
                                    <Bike className="w-6 h-6 text-primary" />
                                    <span>Bike ID: {activeRide.bikeCode}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RideTimer startTime={activeRide.startTime} paidDuration={activeRide.paidDuration} />
                            </CardContent>
                            <CardFooter className="flex flex-col gap-3">
                                 <Button className="w-full" onClick={() => {/* TODO: Add funds logic */}}>
                                    <Wallet className="mr-2" /> Add Time
                                </Button>
                                <Button variant="destructive" className="w-full" onClick={handleEndRide}>
                                    End Ride
                                </Button>
                            </CardFooter>
                        </Card>
                    ) : (
                        <Card className="w-full max-w-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <Bike className="w-6 h-6 text-primary" />
                                    <span>No Active Ride</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground mb-4">You are not currently on a ride. Find a bike and scan it to begin your journey!</p>
                                <Button className="w-full" onClick={() => router.push('/scan')}>
                                    <Zap className="mr-2" />
                                    Scan & Ride
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </main>
                
                <BottomNav />
            </div>
        </MobileShell>
    );
}
