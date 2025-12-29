
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, CheckCircle, RefreshCw, Stethoscope } from "lucide-react";
import { useLocation } from "wouter";

interface MachineStatus {
  id: string;
  name: string;
  type: string;
  healthScore: number;
  status: 'healthy' | 'warning' | 'critical';
  lastScan: string;
  primaryIssue: string;
  isOnline: boolean;
}

export default function GhostOperator() {
  const [machines, setMachines] = useState<MachineStatus[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    loadMachineStatuses();
    const interval = setInterval(loadMachineStatuses, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const loadMachineStatuses = async () => {
    setRefreshing(true);
    try {
      // Load from localStorage (offline-first)
      const scans = JSON.parse(localStorage.getItem('acoustic_doctor_scans') || '[]');
      
      // Group by machine name and get latest scan for each
      const machineMap = new Map<string, any>();
      scans.forEach((scan: any) => {
        const existing = machineMap.get(scan.machineName);
        if (!existing || scan.timestamp > existing.timestamp) {
          machineMap.set(scan.machineName, scan);
        }
      });

      const statuses: MachineStatus[] = Array.from(machineMap.values()).map(scan => ({
        id: scan.machineName,
        name: scan.machineName,
        type: scan.machineType,
        healthScore: scan.healthScore,
        status: scan.status,
        lastScan: new Date(scan.timestamp).toLocaleString(),
        primaryIssue: scan.findings[0]?.description || 'No issues detected',
        isOnline: Date.now() - scan.timestamp < 600000 // Online if scanned in last 10 min
      }));

      setMachines(statuses);
    } catch (error) {
      console.error('Failed to load machine statuses:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === 'healthy') return 'bg-primary/20 text-primary border-primary/50';
    if (status === 'warning') return 'bg-secondary/20 text-secondary border-secondary/50';
    return 'bg-destructive/20 text-destructive border-destructive/50';
  };

  const criticalCount = machines.filter(m => m.status === 'critical').length;
  const warningCount = machines.filter(m => m.status === 'warning').length;
  const healthyCount = machines.filter(m => m.status === 'healthy').length;
  const offlineCount = machines.filter(m => !m.isOnline).length;

  return (
    <div className="space-y-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Ghost <span className="text-primary">Operator</span>
          </h1>
          <p className="text-muted-foreground text-sm font-tech uppercase tracking-widest">
            Remote Multi-Machine Monitoring
          </p>
        </div>
        <Button 
          variant="outline" 
          size="icon"
          onClick={loadMachineStatuses}
          disabled={refreshing}
        >
          <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="glass-panel border-destructive/30">
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-destructive">{criticalCount}</div>
            <div className="text-xs text-muted-foreground font-tech uppercase">Critical</div>
          </CardContent>
        </Card>
        
        <Card className="glass-panel border-secondary/30">
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-secondary">{warningCount}</div>
            <div className="text-xs text-muted-foreground font-tech uppercase">Warning</div>
          </CardContent>
        </Card>
        
        <Card className="glass-panel border-primary/30">
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-primary">{healthyCount}</div>
            <div className="text-xs text-muted-foreground font-tech uppercase">Healthy</div>
          </CardContent>
        </Card>
        
        <Card className="glass-panel border-white/10">
          <CardContent className="pt-6 text-center">
            <div className="text-3xl font-bold text-muted-foreground">{offlineCount}</div>
            <div className="text-xs text-muted-foreground font-tech uppercase">Offline</div>
          </CardContent>
        </Card>
      </div>

      {/* Machine List */}
      <div className="space-y-3">
        {machines.length === 0 ? (
          <Card className="glass-panel">
            <CardContent className="py-12 text-center">
              <Stethoscope className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No machines monitored yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Run acoustic scans from the main dashboard to start monitoring
              </p>
            </CardContent>
          </Card>
        ) : (
          machines.map((machine, idx) => (
            <motion.div
              key={machine.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Card 
                className={`glass-panel border-l-4 cursor-pointer hover:border-accent transition-colors ${
                  machine.status === 'critical' ? 'border-l-destructive' :
                  machine.status === 'warning' ? 'border-l-secondary' :
                  'border-l-primary'
                }`}
                onClick={() => {
                  // Navigate to analysis for this machine
                  const scan = JSON.parse(localStorage.getItem('acoustic_doctor_scans') || '[]')
                    .find((s: any) => s.machineName === machine.name);
                  if (scan) {
                    sessionStorage.setItem('spectrogramData', JSON.stringify(scan.spectrogramData));
                    sessionStorage.setItem('machineName', machine.name);
                    setLocation('/analysis');
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-lg">{machine.name}</h3>
                        <Badge 
                          variant="outline" 
                          className={getStatusColor(machine.status)}
                        >
                          {machine.status.toUpperCase()}
                        </Badge>
                        {!machine.isOnline && (
                          <Badge variant="outline" className="bg-muted/50 text-muted-foreground">
                            OFFLINE
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-sm text-muted-foreground font-tech mb-2">
                        {machine.type} • Last scan: {machine.lastScan}
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        {machine.status === 'healthy' ? (
                          <CheckCircle className="h-4 w-4 text-primary" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-secondary" />
                        )}
                        <span>{machine.primaryIssue}</span>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <div className={`text-3xl font-bold ${
                        machine.status === 'healthy' ? 'text-primary' :
                        machine.status === 'warning' ? 'text-secondary' :
                        'text-destructive'
                      }`}>
                        {machine.healthScore}
                      </div>
                      <div className="text-xs text-muted-foreground font-tech">SCORE</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
