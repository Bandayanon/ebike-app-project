'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// This is a placeholder for a more robust admin check
const ADMIN_EMAIL = 'admin@ebike.com';

export default function AdminDashboard() {
  const router = useRouter();
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push('/admin/login');
      } else {
        setUser(currentUser);
        // Simple check to see if the logged-in user is the admin
        if (currentUser.email === ADMIN_EMAIL) {
          setIsAdmin(true);
        } else {
          // If not an admin, deny access
          toast({
            variant: 'destructive',
            title: 'Access Denied',
            description: 'You do not have permission to access the admin panel.',
          });
          router.push('/login');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth, router, toast]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin/login');
  };

  if (loading || !isAdmin) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center">
      <div className="absolute top-4 right-4">
        <Button onClick={handleLogout} variant="outline">Logout</Button>
      </div>
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="text-muted-foreground">Welcome, {user?.email}. This area is under construction.</p>
    </div>
  );
}
