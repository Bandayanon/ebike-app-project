'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collection, doc, query, where, getDocs } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2 } from 'lucide-react';

interface Station {
  id: string;
  name: string;
  distance: string;
  bikes: number;
}

const addLocationSchema = z.object({
  name: z.string().min(3, { message: 'Station name must be at least 3 characters.' }),
  distance: z.string().min(1, { message: 'Distance is required (e.g., "1.5 km").' }),
  bikes: z.coerce.number().int().min(0, { message: 'Bike count must be a non-negative number.' }),
});

type AddLocationFormValues = z.infer<typeof addLocationSchema>;

export default function BikeLocationsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const stationsQuery = useMemoFirebase(() => collection(firestore, 'stations'), [firestore]);
  const { data: stations, isLoading } = useCollection<Station>(stationsQuery);

  const form = useForm<AddLocationFormValues>({
    resolver: zodResolver(addLocationSchema),
    defaultValues: { name: '', distance: '', bikes: 0 },
  });

  const onSubmit = async (data: AddLocationFormValues) => {
    try {
      const stationsCollection = collection(firestore, 'stations');
      const q = query(stationsCollection, where("name", "==", data.name));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Duplicate Station Name",
          description: `A station with the name "${data.name}" already exists.`,
        });
        return;
      }
      
      addDocumentNonBlocking(stationsCollection, data);

      toast({
        title: 'Success!',
        description: `Station "${data.name}" has been added.`,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error adding station',
        description: error.message,
      });
    }
  };

  const handleDelete = (stationId: string, stationName: string) => {
    if (confirm(`Are you sure you want to delete the station "${stationName}"?`)) {
      const stationDoc = doc(firestore, 'stations', stationId);
      deleteDocumentNonBlocking(stationDoc);
      toast({
        title: 'Station Deleted',
        description: `"${stationName}" has been removed.`,
      });
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add New Station</CardTitle>
            <CardDescription>Create a new location for bikes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Station Name</FormLabel><FormControl><Input placeholder="e.g., People's Park" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="distance" render={({ field }) => (
                  <FormItem><FormLabel>Distance</FormLabel><FormControl><Input placeholder="e.g., 1.2 km" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="bikes" render={({ field }) => (
                  <FormItem><FormLabel>Initial Bike Count</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Adding...' : 'Add Station'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Existing Stations</CardTitle>
            <CardDescription>Manage current bike locations.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Loading stations...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Bikes</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stations?.map((station) => (
                    <TableRow key={station.id}>
                      <TableCell className="font-medium">{station.name}</TableCell>
                      <TableCell>{station.distance}</TableCell>
                      <TableCell>{station.bikes}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(station.id, station.name)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
