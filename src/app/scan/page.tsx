"use client";

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Barcode, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ScanPage() {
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
                        Type the ID found on the bike to start your ride.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex w-full items-center space-x-2">
                        <Input 
                            type="text"
                            placeholder="e.g., B-12345" 
                            className="h-12 text-lg text-center tracking-widest"
                        />
                        <Button type="submit" size="icon" className="h-12 w-12 flex-shrink-0">
                            <ChevronRight className="h-6 w-6" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
