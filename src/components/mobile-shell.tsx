import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function MobileShell({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className={cn("relative w-full max-w-sm h-[844px] bg-background shadow-2xl rounded-3xl border-8 border-black overflow-hidden", className)}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-black rounded-b-xl z-20"></div>
        {children}
      </div>
    </div>
  );
}
