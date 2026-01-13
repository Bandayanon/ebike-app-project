'use client';

import { Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { BottomNav } from "@/components/bottom-nav";
import { Input } from "@/components/ui/input";
import { MobileShell } from "@/components/mobile-shell";
import { useUser } from '@/firebase';
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function Home() {
  const mapImage = PlaceHolderImages.find(p => p.id === 'map-bg');
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <MobileShell>
        <div className="flex h-full w-full items-center justify-center">
          <p>Loading...</p>
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="absolute top-0 left-0 right-0 p-4 z-10 pt-8">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Find E-Bike Station..."
              className="pl-11 h-12 w-full rounded-full bg-card/90 shadow-md backdrop-blur-sm text-base"
            />
          </div>
        </header>

        <main className="flex-grow">
          <div className="absolute inset-0">
            {mapImage && (
              <Image
                src={mapImage.imageUrl}
                alt={mapImage.description}
                fill
                className="object-cover"
                priority
                data-ai-hint={mapImage.imageHint}
              />
            )}
            <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background to-transparent pointer-events-none" />
          </div>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
