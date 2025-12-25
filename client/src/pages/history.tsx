
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Search, Download, Trash2, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StorageManager, ScanRecord } from "@/lib/storageManager";
import { useToast } from "@/hooks/use-toast";

export default function History() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = () => {
    setScans(StorageManager.getAllScans());
  };

  const handleExportAll = () => {
    StorageManager.downloadCSV(scans);
    toast({
      title: "Export Complete",
      description: `Exported ${scans.length} scan records`,
    });
  };

  const handleDelete = (id: string) => {
    StorageManager.deleteScan(id);
    loadScans();
    toast({
      title: "Scan Deleted",
      description: `Removed ${id}`,
    });
  };

  const filteredScans = scans.filter(scan => 
    scan.machineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scan.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Scan History</h1>
            <p className="text-muted-foreground text-sm">
              {scans.length} diagnostic session{scans.length !== 1 ? 's' : ''} recorded
            </p>
          </div>
          {scans.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleExportAll}>
              <Download className="h-4 w-4 mr-2" /> Export All
            </Button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search logs or machines..." 
          className="pl-9 bg-card/50 border-white/5 focus-visible:ring-primary"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {filteredScans.length === 0 && scans.length === 0 && (
        <Card className="glass-panel p-8 text-center">
          <div className="text-muted-foreground">
            <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="font-medium">No scans recorded yet</p>
            <p className="text-sm mt-1">Start a new acoustic scan to see results here</p>
            <Link href="/">
              <Button className="mt-4" variant="outline">
                Start First Scan
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {filteredScans.length === 0 && scans.length > 0 && (
        <Card className="glass-panel p-8 text-center">
          <p className="text-muted-foreground">No matching scans found</p>
        </Card>
      )}

      <div className="space-y-3">
        {filteredScans.map((scan) => (
          <HistoryItem key={scan.id} scan={scan} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}

function HistoryItem({ scan, onDelete }: { scan: ScanRecord; onDelete: (id: string) => void }) {
  const getStatusColor = (status: string) => {
    if (status === 'healthy') return 'text-primary border-primary/20 bg-primary/10';
    if (status === 'warning') return 'text-secondary border-secondary/20 bg-secondary/10';
    if (status === 'critical') return 'text-destructive border-destructive/20 bg-destructive/10';
    return 'text-muted';
  };

  return (
    <Card className="bg-card/40 border-white/5 hover:bg-card/60 transition-colors group">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground group-hover:text-primary transition-colors">
                {scan.machineName}
              </span>
              <Badge variant="outline" className={`font-tech text-xs ${getStatusColor(scan.status)}`}>
                {scan.status.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-tech">
              <span>{scan.id}</span>
              <span>•</span>
              <span>{scan.date}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-2xl font-bold tabular-nums">{scan.healthScore}</div>
              <div className="text-xs text-muted-foreground font-tech">HEALTH</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(scan.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
        
        {scan.findings.length > 0 && (
          <div className="mt-3 pt-3 border-t border-white/5">
            <p className="text-xs text-muted-foreground line-clamp-1">
              {scan.findings[0].description}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
