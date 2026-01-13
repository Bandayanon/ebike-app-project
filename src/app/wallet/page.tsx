import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function WalletPage() {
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
                    <p className="text-5xl font-bold">$12.34</p>
                </CardContent>
                <CardFooter>
                    <Button className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                        <PlusCircle className="mr-2 h-4 w-4"/>
                        Add Funds
                    </Button>
                </CardFooter>
            </Card>

            <div>
                <h2 className="text-lg font-semibold mb-2">Payment Methods</h2>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center">
                            <p className="flex-grow">Visa **** 4242</p>
                            <Button variant="ghost" size="sm">Manage</Button>
                        </div>
                        <Separator className="my-2"/>
                        <Button variant="link" className="p-0 h-auto">Add a new payment method</Button>
                    </CardContent>
                </Card>
            </div>
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
