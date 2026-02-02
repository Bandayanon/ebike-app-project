'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const addBikeSchema = z.object({
  bikeCode: z.string()
    .min(8, { message: 'Bike ID must be 8 characters.' })
    .max(8, { message: 'Bike ID must be 8 characters.' })
    .regex(/^[A-Z0-9]+$/, { message: 'Bike ID must be uppercase letters and numbers.' }),
});

type AddBikeFormValues = z.infer<typeof addBikeSchema>;

export default function AddBikePage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<AddBikeFormValues>({
    resolver: zodResolver(addBikeSchema),
    defaultValues: { bikeCode: '' },
  });

  const onSubmit = async (data: AddBikeFormValues) => {
    try {
      const bikesCollection = collection(firestore, 'bikes');
      const q = query(bikesCollection, where("bikeCode", "==", data.bikeCode));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Duplicate Bike Code",
          description: `A bike with the code "${data.bikeCode}" already exists.`,
        });
        return;
      }
      
      addDocumentNonBlocking(bikesCollection, {
        bikeCode: data.bikeCode,
        status: 'available',
        currentUserId: null,
        startTime: null,
        paidDuration: null,
      });

      toast({
        title: 'Success!',
        description: `Bike "${data.bikeCode}" has been added to the fleet.`,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error adding bike',
        description: error.message,
      });
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Add a New Bike</CardTitle>
          <CardDescription>Enter a unique code for the new bike to add it to the fleet.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-sm">
              <FormField
                control={form.control}
                name="bikeCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bike Code</FormLabel>
                    <FormControl>
                        <Input
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                            placeholder="e.g., BK123XYZ"
                        />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Adding...' : 'Add Bike'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
