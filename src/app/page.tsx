'use client';

import { Bike, Search } from "lucide-react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { BottomNav } from "@/components/bottom-nav";
import { Input } from "@/components/ui/input";
import { MobileShell } from "@/components/mobile-shell";
import { useUser } from '@/firebase';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const stations = [
    { name: "People's Park Station", distance: "0.8 km", bikes: 5, available: true },
    { name: "SM Lanang Premier", distance: "2.5 km", bikes: 12, available: true },
    { name: "Gaisano Mall of Davao", distance: "3.1 km", bikes: 8, available: true },
    { name: "Abreeza Mall Station", distance: "4.2 km", bikes: 4, available: true },
    { name: "Roxas Night Market", distance: "1.5 km", bikes: 0, available: false },
];


export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const filteredStations = stations.filter(station =>
    station.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
                  filteredStations.map((station) => (
                      <Card key={station.name} className="flex items-center p-4">
                          <div className="p-3 bg-primary/10 rounded-lg mr-4">
                              <Bike className="w-6 h-6 text-primary" />
                          </div>
                          <div className="flex-grow">
                              <h3 className="font-semibold">{station.name}</h3>
                              <p className="text-sm text-muted-foreground">{station.distance}</p>
                          </div>
                          <Badge variant={station.available ? "secondary" : "destructive"} className="flex-shrink-0">
                              {station.available ? `${station.bikes} bikes` : "Full"}
                          </Badge>
                      </Card>
                  ))
                ) : (
                  <Card className="flex items-center justify-center p-8 text-center">
                    <p className="text-muted-foreground">No stations found for &quot;{searchQuery}&quot;.</p>
                  </Card>
                )}
            </div>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
