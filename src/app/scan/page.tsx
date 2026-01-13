import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { QrCode, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ScanPage() {
  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col items-center justify-center bg-zinc-900 text-white">
        
        <div className="absolute top-0 left-0 right-0 p-4 pt-8 flex justify-between items-center z-10">
          <h1 className="text-xl font-bold">Scan to Ride</h1>
        </div>
        
        <div className="relative w-64 h-64">
            <div className="absolute -top-1 -left-1 w-12 h-12 border-t-4 border-l-4 border-white rounded-tl-lg"></div>
            <div className="absolute -top-1 -right-1 w-12 h-12 border-t-4 border-r-4 border-white rounded-tr-lg"></div>
            <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-4 border-l-4 border-white rounded-bl-lg"></div>
            <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-4 border-r-4 border-white rounded-br-lg"></div>
        </div>
        
        <p className="text-white/80 text-center mt-6 text-base max-w-xs">Position the E-Bike's QR code within the frame to unlock</p>

        <div className="absolute bottom-24">
            <Button variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white gap-2">
                <Zap className="w-4 h-4" />
                Turn on Flashlight
            </Button>
        </div>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
