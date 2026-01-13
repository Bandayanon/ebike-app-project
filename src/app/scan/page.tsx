"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, writeBatch, doc } from 'firebase/firestore';

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Barcode, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';

const unlockSchema = z.object({
  bikeId: z.string()
    .min(8, { message: 'Bike ID must be 8 characters.' })
    .max(8, { message: 'Bike ID must be 8 characters.' })
    .regex(/^[A-Z0-9]+$/, { message: 'Bike ID must be uppercase letters and numbers.' }),
});

type UnlockFormValues = z.infer<typeof unlockSchema>;

interface UserProfile {
    balance: number;
}

export default function ScanPage() {
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile } = useDoc<UserProfile>(userDocRef);

  const form = useForm<UnlockFormValues>({
    resolver: zodResolver(unlockSchema),
    defaultValues: {
      bikeId: "",
    },
  });

  const onSubmit = async (data: UnlockFormValues) => {
    if (!user || !userProfile || !userDocRef) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "You must be logged in to start a ride.",
        });
        return;
    }
    
    const initialCost = 120;
    if (userProfile.balance < initialCost) {
        toast({
            variant: "destructive",
            title: "Insufficient Funds",
            description: `You need at least ₱${initialCost.toFixed(2)} to start a ride. Please add funds to your wallet.`,
        });
        router.push('/wallet');
        return;
    }

    form.formState.isSubmitting = true;
    toast({
      title: "Looking up bike...",
      description: `Searching for bike with ID: ${data.bikeId}`,
    });

    const bikesRef = collection(firestore, 'bikes');
    const q = query(bikesRef, where("bikeCode", "==", data.bikeId));

    try {
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            toast({ variant: "destructive", title: "Bike Not Found", description: "No bike found with that ID. Please check and try again." });
            return;
        }

        const bikeDoc = querySnapshot.docs[0];
        const bikeData = bikeDoc.data();

        if (bikeData.status !== 'available') {
            toast({ variant: "destructive", title: "Bike Unavailable", description: `This bike is currently ${bikeData.status.replace('_', ' ')}.` });
            return;
        }

        // Use a batch write to ensure atomic update
        const batch = writeBatch(firestore);

        // 1. Update bike status
        batch.update(bikeDoc.ref, {
            status: 'in_use',
            currentUserId: user.uid,
            startTime: new Date(),
            paidDuration: 60, // 1 hour in minutes
        });

        // 2. Deduct funds from user's wallet
        batch.update(userDocRef, {
            balance: userProfile.balance - initialCost,
        });

        await batch.commit();

        toast({
            title: "Ride Started!",
            description: `You have successfully unlocked bike ${data.bikeId}. Enjoy your ride!`,
        });

        router.push('/ride');

    } catch (error) {
        console.error("Error starting ride:", error);
        toast({
            variant: "destructive",
            title: "An Error Occurred",
            description: "Could not start the ride. Please try again.",
        });
    } finally {
        form.formState.isSubmitting = false;
    }
  };

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">Unlock Bike</h1>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center p-4 space-y-6">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <Barcode className="w-6 h-6 text-primary" />
                        <span>Enter Bike ID</span>
                    </CardTitle>
                    <CardDescription>
                        Type the 8-character ID found on the bike to start your ride.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full items-start space-x-2">
                           <FormField
                              control={form.control}
                              name="bikeId"
                              render={({ field }) => (
                                <FormItem className="flex-grow">
                                  <FormControl>
                                    <Input 
                                        {...field}
                                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                        placeholder="e.g., BK123XYZ" 
                                        className="h-12 text-lg text-center tracking-widest"
                                    />
                                  </FormControl>
                                  <FormMessage className="pt-2 text-center" />
                                </FormItem>
                              )}
                            />
                            <Button type="submit" size="icon" className="h-12 w-12 flex-shrink-0" disabled={form.formState.isSubmitting}>
                                <ChevronRight className="h-6 w-6" />
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
