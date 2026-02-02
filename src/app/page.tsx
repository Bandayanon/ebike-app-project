'use client';

import { Search, Bike } from "lucide-react";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { collection } from 'firebase/firestore';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';

import { BottomNav } from "@/components/bottom-nav";
import { Input } from "@/components/ui/input";
import { MobileShell } from "@/components/mobile-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Station {
    id: string;
    name: string;
    distance: string;
    bikes: number;
}

export default function Home() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const stationsQuery = useMemoFirebase(() => collection(firestore, 'stations'), [firestore]);
  const { data: stations, isLoading: stationsLoading } = useCollection<Station>(stationsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const filteredStations = stations?.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (isUserLoading || !user || stationsLoading) {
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
        <header className="p-4 pt-8 border-b">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Find E-Bike Station..."
              className="pl-11 h-12 w-full rounded-xl bg-card text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        <main className="flex-grow p-4 overflow-y-auto pb-20">
            <h2 className="text-lg font-semibold mb-3 text-foreground">Nearby Stations</h2>
            <div className="space-y-3">
                {filteredStations.length > 0 ? (
                  filteredStations.map((station) => {
                    const isAvailable = station.bikes > 0;
                    return (
                      <Card key={station.id} className="flex items-center p-4">
                          <div className="p-3 bg-primary/10 rounded-lg mr-4">
                              <Bike className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-grow">
                              <h3 className="font-semibold">{station.name}</h3>
                              <p className="text-sm text-muted-foreground">{station.distance}</p>
                          </div>
                          <Badge variant={isAvailable ? "secondary" : "destructive"} className="flex-shrink-0">
                              {isAvailable ? `${station.bikes} bikes` : "Full"}
                          </Badge>
                      </Card>
                    );
                })) : (
                  <Card className="flex items-center justify-center p-8 text-center">
                    <p className="text-muted-foreground">
                        {searchQuery ? `No stations found for "${searchQuery}".` : "No stations available."}
                    </p>
                  </Card>
                )}
            </div>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
