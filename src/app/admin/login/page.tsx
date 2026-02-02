'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signInWithEmailAndPassword, onAuthStateChanged, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { Bike } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const registerSchema = z.object({
    pin: z.string().refine((pin) => pin === '1337', { message: 'Invalid admin PIN.' }),
    email: z.string().email({ message: 'Invalid email address.' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

const ADMIN_EMAIL_CHECK = '@ebike.com'; // We can use this to check if user is an admin later

export default function AdminLoginPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        // A simple way to distinguish admins could be a custom claim or email domain
        router.push('/admin');
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [auth, router]);

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { pin: '', email: '', password: '' },
  });

  const handleLogin = async (data: LoginFormValues) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Ensure the admin account document exists.
      // This will fix accounts created before the registration logic was updated.
      const adminAccountRef = doc(firestore, 'admin_accounts', user.uid);
      const username = user.email!.split('@')[0] || 'admin';
      
      // Use setDoc with merge to create if not exists, or update if it does.
      // This is safe because the rules allow an owner to write to their own document.
      setDocumentNonBlocking(adminAccountRef, {
          id: user.uid,
          email: user.email,
          username: username
      }, { merge: true });
      
      toast({ title: 'Login Successful', description: 'Welcome to the Admin Panel!' });
      router.push('/admin');
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Please check your credentials and try again.',
        });
    }
  };

  const handleRegister = async (data: RegisterFormValues) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        const user = userCredential.user;

        // Create the admin account document so the isAdmin() rule works
        const adminAccountRef = doc(firestore, 'admin_accounts', user.uid);
        const username = data.email.split('@')[0] || 'admin';
        
        setDocumentNonBlocking(adminAccountRef, {
            id: user.uid,
            email: data.email,
            username: username
        }, {});

        toast({ title: 'Registration Successful', description: 'Welcome to the Admin Panel!' });
        router.push('/admin');
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: error.message,
        });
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
            
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
              <TabsContent value="login">
                <Card>
                    <CardHeader>
                        <CardTitle>Administrator Login</CardTitle>
                        <CardDescription>Enter your credentials to access the dashboard.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...loginForm}>
                            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                                <FormField control={loginForm.control} name="email" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl><Input placeholder="admin@example.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={loginForm.control} name="password" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <Button type="submit" className="w-full" disabled={loginForm.formState.isSubmitting}>
                                    {loginForm.formState.isSubmitting ? 'Logging in...' : 'Login'}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="register">
                <Card>
                    <CardHeader>
                        <CardTitle>Register Admin</CardTitle>
                        <CardDescription>Create a new administrator account with a valid PIN.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...registerForm}>
                            <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                                <FormField control={registerForm.control} name="pin" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Admin PIN</FormLabel>
                                        <FormControl><Input type="password" placeholder="Enter PIN" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={registerForm.control} name="email" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl><Input placeholder="new.admin@example.com" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={registerForm.control} name="password" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <Button type="submit" className="w-full" disabled={registerForm.formState.isSubmitting}>
                                    {registerForm.formState.isSubmitting ? 'Registering...' : 'Register'}
                                </Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
        </div>
    </div>
  );
}
