import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Bike } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function RidePage() {
  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">My Bike</h1>
        </header>

        <main className="flex-grow flex flex-col items-center justify-center p-4 space-y-4">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <Bike className="w-6 h-6 text-primary" />
                        <span>No Active Ride</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Scan a QR code to start your journey!</p>
                </CardContent>
            </Card>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
