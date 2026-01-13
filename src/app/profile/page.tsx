'use client';

import { useRef, useState, ChangeEvent } from 'react';
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { doc } from "firebase/firestore";
import { ChevronRight, History, LogOut, Settings, User as UserIcon, Wallet } from "lucide-react";

import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';

interface UserProfile {
    username: string;
    email: string;
    avatarUrl?: string;
}

export default function ProfilePage() {
    const { user, isUserLoading } = useUser();
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();


    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && userDocRef) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const newAvatarUrl = reader.result as string;
                // Update Firestore with the new avatar URL
                setDocumentNonBlocking(userDocRef, { avatarUrl: newAvatarUrl }, { merge: true });
                toast({
                    title: "Avatar Updated",
                    description: "Your new profile picture has been saved."
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
        router.push('/login');
    };

    const menuItems = [
        { icon: UserIcon, label: "Account Details", href: "/profile/account" },
        { icon: Wallet, label: "Wallet & Payments", href: "/wallet" },
        { icon: History, label: "Ride History", href: "/profile/history" },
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
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="image/*"
            />
            <Avatar className="w-24 h-24 border-4 border-primary/50 cursor-pointer" onClick={handleAvatarClick}>
                <AvatarImage src={userProfile?.avatarUrl} alt={userProfile?.username} />
                <AvatarFallback className="bg-primary/10">
                    <UserIcon className="w-12 h-12 text-primary" />
                </AvatarFallback>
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
