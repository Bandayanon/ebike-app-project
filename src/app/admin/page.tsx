'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bike, Wrench, PlayCircle } from 'lucide-react';

interface Bike {
  id: string;
  status: 'available' | 'in_use' | 'maintenance';
}

export default function AdminDashboard() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const bikesQuery = useMemoFirebase(() => collection(firestore, 'bikes'), [firestore]);
  const { data: bikes, isLoading: bikesLoading } = useCollection<Bike>(bikesQuery);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/admin/login');
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  const bikeStats = {
    active: bikes?.filter(b => b.status === 'in_use').length || 0,
    available: bikes?.filter(b => b.status === 'available').length || 0,
    maintenance: bikes?.filter(b => b.status === 'maintenance').length || 0,
  };

  if (loading || bikesLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  if (!user) {
    // This case is handled by the redirect in useEffect, but as a fallback
    return (
         <div className="flex h-screen w-full items-center justify-center">
            <p>Redirecting to login...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Welcome, {user.email}</span>
            <Button onClick={handleLogout} variant="outline" size="sm">Logout</Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Bikes</CardTitle>
                    <PlayCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{bikeStats.active}</div>
                    <p className="text-xs text-muted-foreground">Bikes currently in use</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Available Bikes</CardTitle>
                    <Bike className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{bikeStats.available}</div>
                    <p className="text-xs text-muted-foreground">Bikes ready for rental</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Bikes in Maintenance</CardTitle>
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{bikeStats.maintenance}</div>
                    <p className="text-xs text-muted-foreground">Bikes currently under service</p>
                </CardContent>
            </Card>
        </div>

        <div className="mt-8">
            {/* Future content can go here, like a list of all bikes or users */}
        </div>

      </main>
    </div>
  );
}
