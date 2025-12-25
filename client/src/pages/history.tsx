import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function History() {
  const historyItems = [
    { id: "LOG-001", date: "Today, 10:42 AM", score: 65, machine: "CNC Lathe #4", status: "warning" },
    { id: "LOG-002", date: "Yesterday, 4:15 PM", score: 92, machine: "Hydraulic Pump A", status: "healthy" },
    { id: "LOG-003", date: "Oct 24, 09:30 AM", score: 45, machine: "Conveyor Motor", status: "critical" },
    { id: "LOG-004", date: "Oct 22, 11:20 AM", score: 88, machine: "HVAC Unit 2", status: "healthy" },
  ];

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
        />
      </div>

      <div className="space-y-3">
        {historyItems.map((item) => (
          <HistoryItem key={item.id} {...item} />
        ))}
      </div>
    </div>
  );
}

function HistoryItem({ id, date, score, machine, status }: any) {
  const getStatusColor = (s: string) => {
    if (s === 'healthy') return 'text-primary border-primary/20 bg-primary/10';
    if (s === 'warning') return 'text-secondary border-secondary/20 bg-secondary/10';
    if (s === 'critical') return 'text-destructive border-destructive/20 bg-destructive/10';
    return 'text-muted';
  };

  return (
    <Card className="bg-card/40 border-white/5 hover:bg-card/60 transition-colors cursor-pointer group">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground group-hover:text-primary transition-colors">{machine}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-tech">
            <span>{id}</span>
            <span>•</span>
            <span>{date}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          <Badge variant="outline" className={`font-tech ${getStatusColor(status)}`}>
            {score}/100
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
