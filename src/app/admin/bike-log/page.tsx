'use client';

import { useMemo } from 'react';
import { collection, doc } from 'firebase/firestore';
import { MoreHorizontal, Wrench, CheckCircle2 } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Bike {
  id: string;
  bikeCode: string;
  status: 'available' | 'in_use' | 'maintenance';
  currentUserId?: string | null;
}

export default function BikeLogPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const bikesQuery = useMemoFirebase(() => collection(firestore, 'bikes'), [firestore]);
  const { data: bikes, isLoading } = useCollection<Bike>(bikesQuery);

  const handleStatusChange = (bikeId: string, newStatus: 'available' | 'maintenance') => {
    const bikeRef = doc(firestore, 'bikes', bikeId);
    updateDocumentNonBlocking(bikeRef, { status: newStatus });
    toast({
      title: 'Bike Status Updated',
      description: `The bike has been set to "${newStatus}".`,
    });
  };

  const getStatusBadge = (status: Bike['status']) => {
    switch (status) {
      case 'available':
        return <Badge variant="secondary">Available</Badge>;
      case 'in_use':
        return <Badge>In Use</Badge>;
      case 'maintenance':
        return <Badge variant="destructive">Maintenance</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Bike Fleet Log</CardTitle>
          <CardDescription>A real-time overview of every bike in the fleet.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bike Code</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current User</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    Loading bike data...
                  </TableCell>
                </TableRow>
              ) : bikes && bikes.length > 0 ? (
                bikes.map((bike) => (
                  <TableRow key={bike.id}>
                    <TableCell className="font-mono font-medium">{bike.bikeCode}</TableCell>
                    <TableCell>{getStatusBadge(bike.status)}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {bike.currentUserId || 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      {bike.status !== 'in_use' && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {bike.status === 'available' && (
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(bike.id, 'maintenance')}
                              >
                                <Wrench className="mr-2 h-4 w-4" />
                                <span>Set to Maintenance</span>
                              </DropdownMenuItem>
                            )}
                            {bike.status === 'maintenance' && (
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(bike.id, 'available')}
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                <span>Set to Available</span>
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No bikes found in the fleet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}