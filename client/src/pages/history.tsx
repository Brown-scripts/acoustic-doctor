import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function History() {
  const { data: scans, isLoading } = useQuery({
    queryKey: ["scans"],
    queryFn: async () => {
      const response = await fetch("/api/scans");
      if (!response.ok) throw new Error("Failed to fetch scans");
      return response.json();
    },
  });

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Scan History</h1>
        <p className="text-muted-foreground text-sm">Previous diagnostic sessions.</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search logs or machines..." 
          className="pl-9 bg-card/50 border-white/5 focus-visible:ring-primary"
          data-testid="input-search"
        />
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </>
        ) : scans && scans.length > 0 ? (
          scans.map((scan: any) => (
            <HistoryItem key={scan.id} {...scan} />
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground" data-testid="text-no-scans">No scans yet. Start your first diagnostic scan!</p>
          </div>
        )}
      </div>
    </div>
  );
}

function HistoryItem({ id, machineName, healthScore, status, createdAt }: any) {
  const getStatusColor = (s: string) => {
    if (s.includes('Healthy')) return 'text-primary border-primary/20 bg-primary/10';
    if (s.includes('Anomaly')) return 'text-secondary border-secondary/20 bg-secondary/10';
    if (s.includes('Critical')) return 'text-destructive border-destructive/20 bg-destructive/10';
    return 'text-muted';
  };

  const formatDate = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return d.toLocaleDateString();
  };

  return (
    <Card className="bg-card/40 border-white/5 hover:bg-card/60 transition-colors cursor-pointer group" data-testid={`card-scan-${id}`}>
      <CardContent className="p-4 flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground group-hover:text-primary transition-colors" data-testid={`text-machine-${id}`}>{machineName}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-tech">
            <span data-testid={`text-scan-id-${id}`}>{id.slice(0, 8)}</span>
            <span>•</span>
            <span data-testid={`text-date-${id}`}>{formatDate(createdAt)}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          <Badge variant="outline" className={`font-tech ${getStatusColor(status)}`} data-testid={`badge-score-${id}`}>
            {healthScore}/100
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
