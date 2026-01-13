'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signInWithEmailAndPassword, onAuthStateChanged, createUserWithEmailAndPassword } from 'firebase/auth';
import { Bike } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const ADMIN_EMAIL = 'admin@ebike.com';
const ADMIN_PASSWORD = 'admin123';

export default function AdminLoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.email === ADMIN_EMAIL) {
        router.push('/admin');
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [auth, router]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });

  const handleLogin = async (data: LoginFormValues) => {
    if (data.email !== ADMIN_EMAIL) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'This is not a valid admin account.',
      });
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast({ title: 'Login Successful', description: 'Welcome to the Admin Panel!' });
      router.push('/admin');
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
          try {
            toast({ title: 'Admin Account Not Found', description: 'Creating it for you now...' });
            await createUserWithEmailAndPassword(auth, data.email, data.password);
            toast({ title: 'Account Created & Logged In', description: 'Welcome to the Admin Panel!' });
            router.push('/admin');
          } catch (creationError: any) {
             toast({
                variant: 'destructive',
                title: 'Setup Failed',
                description: `Could not create the admin account: ${creationError.message}`,
             });
          }
      } else if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Please check your password and try again.',
        });
      } else {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: error.message,
        });
      }
    }
  };

  if (loading) {
    return <div className="flex min-h-screen w-full items-center justify-center"><p>Loading...</p></div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md">
            <div className="text-center mb-8">
                <div className="inline-block p-4 bg-primary text-primary-foreground rounded-full">
                    <Bike className="w-10 h-10" />
                </div>
                <h1 className="text-4xl font-bold mt-4 tracking-tight">E-Bike Admin Panel</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Administrator Login</CardTitle>
                    <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...loginForm}>
                        <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                            <FormField
                                control={loginForm.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="admin@example.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={loginForm.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" placeholder="••••••••" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full" disabled={loginForm.formState.isSubmitting}>
                                {loginForm.formState.isSubmitting ? 'Logging in...' : 'Login'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
