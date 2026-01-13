'use client';

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronRight, History, LogOut, CreditCard, Settings, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { signOut } from 'firebase/auth';
import { doc } from "firebase/firestore";

interface UserProfile {
    username: string;
    email: string;
}

export default function ProfilePage() {
    const avatarImage = PlaceHolderImages.find(p => p.id === 'user-avatar');
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();

    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const handleLogout = async () => {
        await signOut(auth);
        router.push('/login');
    };

    const menuItems = [
        { icon: UserIcon, label: "Account Details", href: "#" },
        { icon: CreditCard, label: "Payment Options", href: "#" },
        { icon: History, label: "Ride History", href: "#" },
        { icon: Settings, label: "Settings", href: "#" },
    ];

    if (isUserLoading || isProfileLoading) {
        return (
            <MobileShell>
                <div className="flex h-full w-full items-center justify-center">
                    <p>Loading...</p>
                </div>
            </MobileShell>
        );
    }

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col bg-muted/30">
        <header className="p-4 pt-12 flex flex-col items-center gap-2 bg-card">
            <Avatar className="w-24 h-24 border-4 border-primary/50">
                {avatarImage && <AvatarImage src={user?.photoURL || avatarImage.imageUrl} data-ai-hint={avatarImage.imageHint} />}
                <AvatarFallback>{userProfile?.username?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
            <h1 className="text-2xl font-bold text-foreground">{userProfile?.username || 'User Name'}</h1>
            <p className="text-muted-foreground">{user?.email}</p>
        </header>

        <main className="flex-grow overflow-y-auto p-4">
            <Card className="overflow-hidden">
                <ul className="divide-y">
                    {menuItems.map(item => (
                        <li key={item.label}>
                            <Link href={item.href} className="flex items-center p-4 hover:bg-muted/50 transition-colors">
                                <item.icon className="w-5 h-5 mr-4 text-muted-foreground" />
                                <span className="flex-grow">{item.label}</span>
                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </Card>
            <Button variant="ghost" onClick={handleLogout} className="w-full mt-6 text-destructive hover:text-destructive flex items-center gap-2">
                <LogOut className="w-5 h-5"/>
                <span>Logout</span>
            </Button>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
