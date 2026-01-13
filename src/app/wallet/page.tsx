'use client';

import { useState } from 'react';
import { doc, increment } from 'firebase/firestore';
import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, PlusCircle, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';

interface UserProfile {
    balance: number;
}

// A simple placeholder for the PayPal icon
const PayPalIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M14.5 9.5H8.7c-.8 0-1.5.7-1.5 1.5v3c0 .8.7 1.5 1.5 1.5h2.5c.8 0 1.5-.7 1.5-1.5V13c0-.6.4-1 1-1h1.2c.5 0 .8-.5.6-.9-.3-.8-1-1.6-2.3-1.6z"/>
        <path d="M10.8 9.5H15c2.2 0 4 1.8 4 4v.5c0 1.9-1.6 3.5-3.5 3.5H9.3c-.6 0-1.1-.4-1.3-.9L5.2 9.5H10.8z"/>
    </svg>
);

export default function WalletPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [amount, setAmount] = useState('');
    const { toast } = useToast();
    
    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userDocRef);

    const handleAddFunds = () => {
        if (!userDocRef) return;
        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            toast({
                variant: 'destructive',
                title: 'Invalid Amount',
                description: 'Please enter a positive number.',
            });
            return;
        }
        
        setDocumentNonBlocking(userDocRef, { balance: increment(numericAmount) }, { merge: true });
        
        toast({
            title: 'Funds Added',
            description: `You have successfully added ₱${numericAmount.toFixed(2)} to your wallet.`,
        });

        setAmount('');
        setIsDialogOpen(false);
    };

    const isLoading = isUserLoading || isProfileLoading;
    const balance = userProfile?.balance ?? 0;

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">Wallet</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-6">
            <Card className="bg-gradient-to-br from-primary to-cyan-400 text-primary-foreground">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Wallet/>
                        <span>Balance</span>
                    </CardTitle>
                    <CardDescription className="text-primary-foreground/80">Available credits for rides</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                         <p className="text-5xl font-bold">Loading...</p>
                    ) : (
                        <p className="text-5xl font-bold">₱{balance.toFixed(2)}</p>
                    )}
                </CardContent>
                <CardFooter>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                             <Button className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                                <PlusCircle className="mr-2 h-4 w-4"/>
                                Add Funds
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Add Funds</DialogTitle>
                                <DialogDescription>
                                    Enter the amount you want to add to your wallet.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label htmlFor="amount" className="text-right">
                                        Amount (₱)
                                    </Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="e.g., 50.00"
                                        className="col-span-3"
                                        min="0.01"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" onClick={handleAddFunds}>Confirm</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardFooter>
            </Card>

            <div>
                <h2 className="text-lg font-semibold mb-2">Payment Methods</h2>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center">
                            <p className="flex-grow font-medium">Visa **** 4242</p>
                            <Button variant="ghost" size="sm">Manage</Button>
                        </div>
                        <Separator className="my-4"/>
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-muted-foreground">Add a new payment method</h3>
                            <Button variant="outline" className="w-full justify-start">
                                <CreditCard className="mr-3" />
                                Add Credit/Debit Card
                            </Button>
                            <Button variant="outline" className="w-full justify-start">
                                <PayPalIcon className="mr-3 text-blue-600" />
                                Connect PayPal
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
