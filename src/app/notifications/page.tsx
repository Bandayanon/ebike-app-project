import { BottomNav } from "@/components/bottom-nav";
import { MobileShell } from "@/components/mobile-shell";
import { Bell, Zap } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function NotificationsPage() {
    const notifications = [
        {
            icon: Zap,
            title: "New promotion available!",
            description: "Get 20% off your next ride. Ends this Sunday.",
            time: "2h ago",
        },
        {
            icon: Bell,
            title: "Station Update",
            description: "The station at Main St. is temporarily closed for maintenance.",
            time: "1d ago",
        }
    ];

  return (
    <MobileShell>
      <div className="relative h-full w-full flex flex-col">
        <header className="p-4 pt-8 border-b">
            <h1 className="text-2xl font-bold text-center text-foreground">Notifications</h1>
        </header>

        <main className="flex-grow overflow-y-auto p-4 space-y-4">
            {notifications.map((note, index) => (
                <Card key={index}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full">
                                <note.icon className="w-5 h-5 text-primary" />
                            </div>
                            <h3 className="font-semibold">{note.title}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground">{note.time}</p>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{note.description}</p>
                    </CardContent>
                </Card>
            ))}
        </main>
        
        <BottomNav />
      </div>
    </MobileShell>
  );
}
