import { Link, useLocation } from "wouter";
import { Activity, Mic, History, Menu, Settings, ClipboardList, Wand2, LogOut, User, Microscope } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CreditMeter } from "@/components/credit-meter";
import { useAuth } from "@/contexts/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { offlineManager } from "@/lib/offlineManager";
import { Wifi, WifiOff } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, signOut } = useAuth();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingScans, setPendingScans] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check pending scans
    const checkPending = async () => {
      const pending = await offlineManager.getPendingScans();
      setPendingScans(pending.length);
    };
    checkPending();
    const interval = setInterval(checkPending, 10000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Decorative Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      <div className="scan-line" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass-panel border-b-0 border-b-white/5 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary animate-pulse" />
          <span className="font-tech font-bold text-lg tracking-tight">
            ACOUSTIC<span className="text-primary">DOCTOR</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          {!isOnline && (
            <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/50 gap-2">
              <WifiOff className="h-3 w-3" />
              Offline Mode
              {pendingScans > 0 && ` (${pendingScans} pending)`}
            </Badge>
          )}
          {isOnline && pendingScans > 0 && (
            <Badge variant="outline" className="bg-primary/20 text-primary border-primary/50 gap-2">
              <Wifi className="h-3 w-3 animate-pulse" />
              Syncing...
            </Badge>
          )}
          <CreditMeter projectId="default" />
          {user && (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.photoURL || undefined} />
                <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </div>
          )}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary hover:bg-transparent">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-card border-l-border text-foreground">
              <div className="flex flex-col gap-4 mt-8">
                <Link href="/">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Mic className="h-4 w-4" /> Diagnosis
                  </Button>
                </Link>
                <Link href="/history">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <History className="h-4 w-4" /> Scan History
                  </Button>
                </Link>
                <Link href="/shift-handover">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <ClipboardList className="h-4 w-4" /> Handover
                  </Button>
                </Link>
                <Link href="/material-whisperer">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Microscope className="h-4 w-4" /> Material ID
                  </Button>
                </Link>
                <Link href="/studio">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Wand2 className="h-4 w-4" /> Social Studio
                  </Button>
                </Link>
                <Link href="/ghost-operator">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Activity className="h-5 w-5" />
                    Ghost Operator
                  </Button>
                </Link>
                <Link href="/tool-life-betting">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Wand2 className="h-4 w-4" /> Tool-Life Betting
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="ghost" className="w-full justify-start gap-2 font-tech">
                    <Settings className="h-4 w-4" /> Admin Dashboard
                  </Button>
                </Link>
                {user && (
                  <>
                    <div className="border-t border-white/10 my-2" />
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 font-tech text-red-400 hover:text-red-300"
                      onClick={signOut}
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative z-10 p-4 max-w-md mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav (Mobile) */}
      <nav className="glass-panel sticky bottom-4 mx-4 mb-4 rounded-2xl flex items-center justify-around p-2 md:hidden">
        <NavItem href="/" icon={Mic} label="Scan" active={location === "/"} />
        <NavItem href="/history" icon={History} label="History" active={location === "/history"} />
        <NavItem href="/shift-handover" icon={ClipboardList} label="Handover" active={location === "/shift-handover"} />
      </nav>
    </div>
  );
}

function NavItem({ href, icon: Icon, label, active }: any) {
  return (
    <Link href={href}>
      <button className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${active ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
        <Icon className="h-5 w-5" />
        <span className="text-[10px] font-tech mt-1 uppercase tracking-wider">{label}</span>
      </button>
    </Link>
  );
}