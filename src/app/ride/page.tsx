'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, Timestamp, doc, serverTimestamp, updateDoc, writeBatch, increment } from 'firebase/firestore';
import { Bike, Timer, Wallet, Zap } from 'lucide-react';
import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { Progress } from '@/components/ui/progress';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface ActiveRide {
    id: string;
    bikeCode: string;
    startTime: Timestamp;
    paidDuration: number; // in minutes
}

interface UserProfile {
    balance: number;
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

    const totalPaidSeconds = paidDuration * 60;
    const remainingSeconds = Math.max(0, totalPaidSeconds - elapsedSeconds);
    const remainingMinutes = Math.ceil(remainingSeconds / 60);
    const progress = (remainingSeconds / totalPaidSeconds) * 100;

    return (
        <div className="space-y-4 text-center">
            <div>
                <p className="text-sm text-muted-foreground">Time Remaining</p>
                <p className="text-3xl font-bold">{remainingMinutes} min</p>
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
    const { toast } = useToast();

    const activeRideQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, 'bikes'),
            where('currentUserId', '==', user.uid),
            where('status', '==', 'in_use')
        );
    }, [firestore, user]);

    const userDocRef = useMemoFirebase(() => {
      if (!user) return null;
      return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile } = useDoc<UserProfile>(userDocRef);
    const { data: activeBikes, isLoading: isRideLoading } = useCollection<ActiveRide>(activeRideQuery);
    
    const activeRide = activeBikes?.[0];

    const handleAddTime = async () => {
        if (!user || !activeRide || !userDocRef || !userProfile) return;

        const additionalHourCost = 50;
        if (userProfile.balance < additionalHourCost) {
            toast({
                variant: 'destructive',
                title: 'Insufficient Funds',
                description: `You need at least ₱${additionalHourCost.toFixed(2)} to add another hour.`
            });
            router.push('/wallet');
            return;
        }

        const bikeRef = doc(firestore, 'bikes', activeRide.id);

        try {
            const batch = writeBatch(firestore);

            batch.update(bikeRef, {
                paidDuration: increment(60) // Add 60 minutes
            });

            batch.update(userDocRef, {
                balance: increment(-additionalHourCost)
            });

            await batch.commit();

            toast({
                title: 'Time Added',
                description: '1 hour has been added to your ride.',
            });

        } catch (error) {
            console.error("Error adding time:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Could not add time to your ride. Please try again.",
            });
        }
    };


    const handleEndRide = async () => {
        if (!user || !activeRide) return;

        const bikeRef = doc(firestore, 'bikes', activeRide.id);
        const userRidesRef = collection(firestore, 'users', user.uid, 'rides');

        try {
            // Calculate ride duration
            const startTime = activeRide.startTime.toDate();
            const endTime = new Date();
            const durationInSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

            // 1. Create ride history document (non-blocking)
            addDocumentNonBlocking(userRidesRef, {
                bikeCode: activeRide.bikeCode,
                startTime: activeRide.startTime,
                endTime: Timestamp.fromDate(endTime),
                durationInSeconds: durationInSeconds,
            });

            // 2. Update bike status to 'available'
            await updateDoc(bikeRef, {
                status: 'available',
                currentUserId: null,
                startTime: null,
                paidDuration: null
            });
            
            toast({
                title: 'Ride Ended',
                description: `Your ride lasted ${Math.floor(durationInSeconds / 60)} minutes.`,
            });
            
            // 3. Navigate to ride history page
            router.push('/profile/history');

        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'Error Ending Ride',
                description: 'Could not update bike status. Please try again.',
            });
        }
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
                                 <Button className="w-full" onClick={handleAddTime}>
                                    <Wallet className="mr-2" /> Add 1 Hour (₱50.00)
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
