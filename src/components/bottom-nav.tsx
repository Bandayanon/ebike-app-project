"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, Bell, User, Barcode, Bike } from "lucide-react";
import { cn } from "@/lib/utils";

const leftNavItems = [
  { href: "/", icon: Map, label: "Map" },
  { href: "/ride", icon: Bike, label: "My Bike" },
];

const rightNavItems = [
  { href: "/notifications", icon: Bell, label: "Notify" },
  { href: "/profile", icon: User, label: "Profile" },
];

const NavItem = ({ href, icon: Icon, label, pathname }: { href: string; icon: React.ElementType; label: string; pathname: string }) => {
  const isActive = pathname === href;
  return (
    <Link href={href} className="flex flex-col items-center justify-center gap-1 text-muted-foreground flex-1">
      <Icon
        className={cn("w-6 h-6 transition-colors", isActive ? "text-primary" : "text-muted-foreground hover:text-foreground")}
      />
      <span className={cn("text-xs font-medium", isActive ? "text-primary" : "text-muted-foreground")}>
        {label}
      </span>
    </Link>
  );
};

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 bg-card/80 backdrop-blur-sm border-t">
      <div className="flex justify-between items-center h-full px-2">
        <div className="flex justify-around items-center w-2/5 h-full">
          {leftNavItems.map((item) => <NavItem key={item.href} {...item} pathname={pathname} />)}
        </div>
        
        <div className="w-1/5 flex justify-center">
            <Link href="/scan" className="relative -top-6">
                <div
                className={cn(
                    "flex items-center justify-center w-16 h-16 rounded-full bg-accent shadow-lg shadow-accent/40 transition-transform hover:scale-105",
                )}
                >
                <Barcode className="w-8 h-8 text-accent-foreground" />
                <span className="sr-only">Enter Bike ID</span>
                </div>
            </Link>
        </div>

        <div className="flex justify-around items-center w-2/5 h-full">
          {rightNavItems.map((item) => <NavItem key={item.href} {...item} pathname={pathname} />)}
        </div>
      </div>
    </div>
  );
}
