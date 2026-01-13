'use client';

import { ChevronLeft, Clock, Bike, Info } from "lucide-react";
import Link from "next/link";
import { MobileShell } from "@/components/mobile-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function RideHistoryPage() {
  const accumulatedTime = "0h 0m";
  const bikesRidden = 0;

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
            
            <div className="text-center text-muted-foreground space-y-4 py-8">
                <Info className="w-12 h-12 mx-auto text-muted-foreground/50" />
                <div>
                    <h3 className="text-lg font-semibold text-foreground">No Rides Yet</h3>
                    <p className="text-sm">Your past rides will appear here once you've completed a journey.</p>
                </div>
            </div>
        </main>
      </div>
    </MobileShell>
  );
}
