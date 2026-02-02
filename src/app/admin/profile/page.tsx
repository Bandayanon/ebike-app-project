'use client';

import { useEffect, useRef, useState, ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doc } from 'firebase/firestore';
import { User as UserIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface AdminProfile {
    name: string;
    email: string;
    phoneNumber?: string;
    avatarUrl?: string;
}

const profileSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  phoneNumber: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function AdminProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const adminDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'admin_accounts', user.uid);
  }, [firestore, user]);

  const { data: adminProfile, isLoading: isProfileLoading } = useDoc<AdminProfile>(adminDocRef);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', phoneNumber: '' },
  });

  useEffect(() => {
    if (adminProfile) {
      form.reset({
        name: adminProfile.name || '',
        phoneNumber: adminProfile.phoneNumber || '',
      });
    }
  }, [adminProfile, form]);

  const handleProfileUpdate = async (data: ProfileFormValues) => {
    if (!adminDocRef) return;

    try {
      const updatedData = {
        name: data.name,
        phoneNumber: data.phoneNumber,
      };
      setDocumentNonBlocking(adminDocRef, updatedData, { merge: true });
      toast({ title: 'Profile Updated', description: 'Your information has been saved.' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not save your profile. Please try again.',
      });
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && adminDocRef) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const newAvatarUrl = reader.result as string;
              setDocumentNonBlocking(adminDocRef, { avatarUrl: newAvatarUrl }, { merge: true });
              toast({
                  title: "Avatar Updated",
                  description: "Your new profile picture has been saved."
              });
          };
          reader.readAsDataURL(file);
      }
  };

  if (isUserLoading || isProfileLoading) {
    return <div className="flex h-full w-full items-center justify-center"><p>Loading profile...</p></div>;
  }

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Admin Profile</CardTitle>
          <CardDescription>Manage your personal account details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                />
                <Avatar className="w-24 h-24 border-2 border-primary/50 cursor-pointer" onClick={handleAvatarClick}>
                    <AvatarImage src={adminProfile?.avatarUrl} alt={adminProfile?.name} />
                    <AvatarFallback className="bg-muted">
                        <UserIcon className="w-12 h-12 text-muted-foreground" />
                    </AvatarFallback>
                </Avatar>
                 <div>
                    <h2 className="text-2xl font-bold">{adminProfile?.name}</h2>
                    <p className="text-muted-foreground">{adminProfile?.email}</p>
                 </div>
            </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleProfileUpdate)} className="space-y-4 max-w-lg">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl><Input placeholder="Your full name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number (PH)</FormLabel>
                  <FormControl><Input type="tel" placeholder="+63 9XX XXX XXXX" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
