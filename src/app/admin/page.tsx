'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, collectionGroup, getDocs, query, Timestamp } from 'firebase/firestore';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bike, Wrench, PlayCircle, DollarSign, User as UserIcon } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { subDays, format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface Bike {
  id: string;
  status: 'available' | 'in_use' | 'maintenance';
  paidDuration?: number;
}

interface Ride {
    id: string;
    bikeCode: string;
    startTime: Timestamp;
    endTime: Timestamp;
    durationInSeconds: number;
}

const calculateRideCost = (durationInMinutes: number) => {
    if (durationInMinutes <= 0) return 0;
    const initialCost = 120;
    if (durationInMinutes <= 60) return initialCost;
    const additionalHours = Math.ceil((durationInMinutes - 60) / 60);
    return initialCost + additionalHours * 50;
};

export default function AdminDashboard() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any>(null);
  const { toast } = useToast();

  const bikesQuery = useMemoFirebase(() => collection(firestore, 'bikes'), [firestore]);
  const { data: bikes, isLoading: bikesLoading, error: bikesError } = useCollection<Bike>(bikesQuery);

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

  useEffect(() => {
    if (!firestore || !user) return;

    const fetchRevenueData = async () => {
      try {
        const allRidesQuery = query(collectionGroup(firestore, 'rides'));
        const ridesSnapshot = await getDocs(allRidesQuery);
        const allRides = ridesSnapshot.docs.map(doc => doc.data() as Ride);

        const activeRides = bikes?.filter(b => b.status === 'in_use') || [];
        const activeRevenue = activeRides.reduce((acc, bike) => {
            if (!bike.paidDuration) return acc;
            return acc + calculateRideCost(bike.paidDuration);
        }, 0);

        const today = new Date();
        const dailyRevenue = Array.from({ length: 7 }, (_, i) => {
            const date = subDays(today, i);
            return {
                date: format(date, 'MMM d'),
                revenue: 0,
            };
        }).reverse();

        let totalHistoricalRevenue = 0;

        allRides.forEach(ride => {
            const rideCost = calculateRideCost(ride.durationInSeconds / 60);
            totalHistoricalRevenue += rideCost;
            
            const rideEndDate = ride.endTime.toDate();
            const dayDiff = Math.floor((today.getTime() - rideEndDate.getTime()) / (1000 * 3600 * 24));

            if (dayDiff >= 0 && dayDiff < 7) {
                const dateKey = format(rideEndDate, 'MMM d');
                const dayData = dailyRevenue.find(d => d.date === dateKey);
                if (dayData) {
                    dayData.revenue += rideCost;
                }
            }
        });

        setRevenueData({
            activeRevenue,
            totalHistoricalRevenue,
            dailyRevenue,
        });
      } catch (error: any) {
        console.error("Error fetching revenue data:", error);
        toast({
          variant: "destructive",
          title: "Permission Error",
          description: "Could not fetch ride data. Please check Firestore rules."
        });
      }
    };

    if (bikes && !bikesLoading) {
        fetchRevenueData();
    }
  }, [firestore, user, bikes, bikesLoading, toast]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  const bikeStats = {
    active: bikes?.filter(b => b.status === 'in_use').length || 0,
    available: bikes?.filter(b => b.status === 'available').length || 0,
    maintenance: bikes?.filter(b => b.status === 'maintenance').length || 0,
  };

  const revenueChartData = [
    { name: 'Total Revenue', value: revenueData?.totalHistoricalRevenue || 0 },
    { name: 'Potential Revenue (Active)', value: revenueData?.activeRevenue || 0 },
  ];

  if (loading || bikesLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
         <div className="flex h-screen w-full items-center justify-center">
            <p>Redirecting to login...</p>
        </div>
    );
  }

  return (
    <>
      <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-gray-100/40 px-6 dark:bg-gray-800/40">
        <div className="w-full flex-1">
           <h1 className="text-lg font-semibold md:text-2xl">Dashboard</h1>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
            <Button
                variant="ghost"
                size="icon"
                className="rounded-full border w-8 h-8"
            >
                <UserIcon className="h-4 w-4" />
                <span className="sr-only">Toggle user menu</span>
            </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
            <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>Logout</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Rides</CardTitle>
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
                    <CardTitle className="text-sm font-medium">In Maintenance</CardTitle>
                    <Wrench className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{bikeStats.maintenance}</div>
                    <p className="text-xs text-muted-foreground">Bikes under service</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₱{revenueData?.totalHistoricalRevenue.toFixed(2) || '0.00'}</div>
                    <p className="text-xs text-muted-foreground">From all completed rides</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-2">
            <Card className="lg:col-span-2">
                 <CardHeader>
                    <CardTitle>Revenue Overview</CardTitle>
                    <CardDescription>Completed rides vs. potential from active rides.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={revenueChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                             <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip formatter={(value: number) => `₱${value.toFixed(2)}`} />
                            <Legend />
                            <Bar dataKey="value" name="Revenue (PHP)" fill="hsl(var(--primary))" />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
            <Card className="lg:col-span-3">
                 <CardHeader>
                    <CardTitle>Daily Revenue (Last 7 Days)</CardTitle>
                     <CardDescription>Revenue from rides completed each day.</CardDescription>
                </CardHeader>
                <CardContent>
                     <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={revenueData?.dailyRevenue} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(value: number) => `₱${value.toFixed(2)}`} />
                            <Legend />
                            <Line type="monotone" dataKey="revenue" name="Revenue (PHP)" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>

      </main>
    </>
  );
}
