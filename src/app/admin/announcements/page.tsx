'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collection, doc, serverTimestamp, query, orderBy, Timestamp } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Separator } from '@/components/ui/separator';
import { Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Announcement {
  id: string;
  title: string;
  description: string;
  createdAt: Timestamp;
}

const announcementSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
});

type AnnouncementFormValues = z.infer<typeof announcementSchema>;

export default function AnnouncementsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();

  const announcementsQuery = useMemoFirebase(() => query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')), [firestore]);
  const { data: announcements, isLoading } = useCollection<Announcement>(announcementsQuery);

  const form = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: { title: '', description: '' },
  });

  const onSubmit = async (data: AnnouncementFormValues) => {
    try {
      const announcementsCollection = collection(firestore, 'announcements');
      addDocumentNonBlocking(announcementsCollection, {
        ...data,
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'Success!',
        description: `Announcement "${data.title}" has been published.`,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error creating announcement',
        description: error.message,
      });
    }
  };

  const handleDelete = (announcementId: string, title: string) => {
    if (confirm(`Are you sure you want to delete the announcement "${title}"?`)) {
      const announcementDoc = doc(firestore, 'announcements', announcementId);
      deleteDocumentNonBlocking(announcementDoc);
      toast({
        title: 'Announcement Deleted',
        description: `"${title}" has been removed.`,
      });
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Create Announcement</CardTitle>
            <CardDescription>Send a message to all users.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., System Maintenance" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="e.g., We will be undergoing scheduled maintenance..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? 'Publishing...' : 'Publish Announcement'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Published Announcements</CardTitle>
            <CardDescription>Manage past announcements.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Loading announcements...</p>
            ) : (
              <div className="space-y-4">
                {announcements?.map((announcement) => (
                  <div key={announcement.id} className="flex items-start gap-4">
                    <div className="flex-grow">
                      <p className="font-semibold">{announcement.title}</p>
                      <p className="text-sm text-muted-foreground">{announcement.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {announcement.createdAt ? formatDistanceToNow(announcement.createdAt.toDate(), { addSuffix: true }) : 'Just now'}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(announcement.id, announcement.title)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {announcements && announcements.length === 0 && (
                    <p className="text-muted-foreground text-center">No announcements have been published.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
