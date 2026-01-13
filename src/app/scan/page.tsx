"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Barcode, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const unlockSchema = z.object({
  bikeId: z.string()
    .min(8, { message: 'Bike ID must be 8 characters.' })
    .max(8, { message: 'Bike ID must be 8 characters.' })
    .regex(/^[A-Z0-9]+$/, { message: 'Bike ID must be uppercase letters and numbers.' }),
});

type UnlockFormValues = z.infer<typeof unlockSchema>;

export default function ScanPage() {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<UnlockFormValues>({
    resolver: zodResolver(unlockSchema),
    defaultValues: {
      bikeId: "",
    },
  });

  // TODO: Implement bike lookup and unlocking logic
  const onSubmit = async (data: UnlockFormValues) => {
    toast({
      title: "Looking up bike...",
      description: `Searching for bike with ID: ${data.bikeId}`,
    });

    // Placeholder for database lookup
    console.log("Submitted Bike ID:", data.bikeId);
    
    // In a real implementation, you would:
    // 1. Query the 'bikes' collection for a document with bikeCode === data.bikeId
    // 2. Check if the bike exists and is available
    // 3. If so, update its status to 'in_use' and associate it with the user
    // 4. Navigate to the active ride page: router.push('/ride');
    // 5. If not, show an error toast.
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
