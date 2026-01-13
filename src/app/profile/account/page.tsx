'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { doc } from 'firebase/firestore';
import { updateEmail, sendPasswordResetEmail } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { MobileShell } from '@/components/mobile-shell';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface UserProfile {
    username: string;
    email: string;
    phoneNumber?: string;
    address?: string;
}

const profileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters.'),
  email: z.string().email('Invalid email address.'),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function AccountDetailsPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { username: '', email: '', phoneNumber: '', address: '' },
  });

  useEffect(() => {
    if (userProfile) {
      profileForm.reset({
        username: userProfile.username,
        email: userProfile.email,
        phoneNumber: userProfile.phoneNumber || '',
        address: userProfile.address || '',
      });
    }
  }, [userProfile, profileForm]);

  const handleProfileUpdate = async (data: ProfileFormValues) => {
    if (!user || !userDocRef) return;

    try {
      if (data.email !== user.email) {
        // Re-authentication might be needed for security-sensitive operations like changing an email.
        // For simplicity, we are showing a toast, but in a real app, you'd want to handle re-authentication.
        await updateEmail(user, data.email);
        toast({ title: 'Email Updated', description: 'Your email has been changed. You might need to log in again.' });
      }

      const updatedData = {
        username: data.username,
        email: data.email,
        phoneNumber: data.phoneNumber,
        address: data.address,
      };
      setDocumentNonBlocking(userDocRef, updatedData, { merge: true });

      toast({ title: 'Profile Updated', description: 'Your information has been saved.' });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Please re-authenticate to change your email. For other fields, please try again.',
      });
    }
  };
  
  const handlePasswordReset = async () => {
    if (!user || !user.email) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not find user email to send reset link.',
        });
        return;
    }
    try {
        await sendPasswordResetEmail(auth, user.email);
        toast({
            title: 'Password Reset Email Sent',
            description: `A reset link has been sent to ${user.email}.`,
        });
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Failed to Send Reset Email',
            description: error.message,
        });
    }
  };
  
  if (isUserLoading || isProfileLoading) {
    return (
      <MobileShell><div className="flex h-full w-full items-center justify-center"><p>Loading...</p></div></MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b flex items-center gap-4">
            <Link href="/profile" className="p-2">
                <ChevronLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Account Details</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...profileForm}>
                <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)} className="space-y-4">
                  <FormField control={profileForm.control} name="username" render={({ field }) => (
                    <FormItem><FormLabel>Username</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={profileForm.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={profileForm.control} name="phoneNumber" render={({ field }) => (
                    <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={profileForm.control} name="address" render={({ field }) => (
                    <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="flex justify-end">
                      <Button variant="link" type="button" onClick={handlePasswordReset} className="p-0 h-auto text-sm">
                        Forgot password?
                      </Button>
                  </div>
                  <Button type="submit" className="w-full" disabled={profileForm.formState.isSubmitting}>
                    {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </main>
      </div>
    </MobileShell>
  );
}
