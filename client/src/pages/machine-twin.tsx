
import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Activity, 
  AlertTriangle, 
  ArrowLeft, 
  Stethoscope, 
  Wrench,
  Package,
  TrendingDown,
  Clock,
  RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface MachineTwinData {
  machineId: string;
  machineName: string;
  machineType: string;
  currentHealth: number;
  status: 'healthy' | 'warning' | 'critical';
  lastScan: string;
  acousticHistory: Array<{ timestamp: number; healthScore: number }>;
  toolWear: {
    remainingLife: number;
    failureRisk: number;
    timeUntilFailure: string;
  } | null;
  currentMaterial: string | null;
  lastHandover: {
    timestamp: number;
    technician: string;
    notes: string;
    flags: string[];
  } | null;
  recommendations: string[];
  recentFindings: Array<{
    timestamp: number;
    type: string;
    description: string;
    severity: string;
  }>;
}

export default function MachineTwin() {
  const [match, params] = useRoute("/machines/:id");
  const [, setLocation] = useLocation();
  const [twinData, setTwinData] = useState<MachineTwinData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (match && params?.id) {
      loadMachineTwin(params.id);
    }
  }, [match, params]);

  const loadMachineTwin = async (machineId: string) => {
    setLoading(true);
    try {
      // Load all relevant data from localStorage
      const scans = JSON.parse(localStorage.getItem('acoustic_doctor_scans') || '[]');
      
      // Filter scans for this machine
      const machineScans = scans
        .filter((scan: any) => scan.machineName === machineId)
        .sort((a: any, b: any) => b.timestamp - a.timestamp);

      if (machineScans.length === 0) {
        setTwinData(null);
        return;
      }

      const latestScan = machineScans[0];

      // Build health history (last 30 days)
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const healthHistory = machineScans
        .filter((scan: any) => scan.timestamp > thirtyDaysAgo)
        .map((scan: any) => ({
          timestamp: scan.timestamp,
          healthScore: scan.healthScore
        }))
        .reverse();

      // Extract recent findings
      const recentFindings = machineScans
        .slice(0, 5)
        .flatMap((scan: any) => 
          scan.findings?.map((f: any) => ({
            timestamp: scan.timestamp,
            type: f.type,
            description: f.description,
            severity: f.severity
          })) || []
        );

      // Mock tool wear data (in real version, would load from tool-life-betting storage)
      const toolWear = {
        remainingLife: 45,
        failureRisk: 55,
        timeUntilFailure: "3.2 hours"
      };

      // Mock handover data (would load from shift-handover storage)
      const lastHandover = {
        timestamp: Date.now() - (2 * 60 * 60 * 1000),
        technician: "John D.",
        notes: "Machine running slightly rough, adjusted feed rate",
        flags: ["Acoustic concern noted", "Feed rate changed"]
      };

      setTwinData({
        machineId,
        machineName: latestScan.machineName,
        machineType: latestScan.machineType,
        currentHealth: latestScan.healthScore,
        status: latestScan.status,
        lastScan: new Date(latestScan.timestamp).toLocaleString(),
        acousticHistory: healthHistory,
        toolWear,
        currentMaterial: "6061 Aluminum",
        lastHandover,
        recommendations: latestScan.recommendations || [],
        recentFindings
      });
    } catch (error) {
      console.error('Failed to load machine twin:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!match) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <RefreshCw className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground font-tech">Loading Machine Twin...</p>
        </div>
      </div>
    );
  }

  if (!twinData) {
    return (
      <div className="container max-w-4xl py-8">
        <Button variant="ghost" onClick={() => setLocation("/ghost-operator")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
        <Card className="glass-panel mt-6">
          <CardContent className="py-12 text-center">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No data found for this machine</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/ghost-operator")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold font-tech">{twinData.machineName}</h1>
            <p className="text-sm text-muted-foreground">{twinData.machineType} • Digital Twin</p>
          </div>
        </div>
        <Badge 
          variant="outline" 
          className={`text-lg px-4 py-2 ${
            twinData.status === 'healthy' ? 'border-primary text-primary' :
            twinData.status === 'warning' ? 'border-secondary text-secondary' :
            'border-destructive text-destructive'
          }`}
        >
          {twinData.currentHealth}/100
        </Badge>
      </div>

      {/* Real-Time Status Grid */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Acoustic Health */}
        <Card className="glass-panel border-l-4 border-l-primary">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-primary" />
              Acoustic Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary mb-2">
              {twinData.currentHealth}%
            </div>
            <p className="text-xs text-muted-foreground">
              Last scan: {twinData.lastScan}
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              onClick={() => setLocation("/")}
            >
              Run Scan
            </Button>
          </CardContent>
        </Card>

        {/* Tool Wear */}
        <Card className="glass-panel border-l-4 border-l-secondary">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Wrench className="h-4 w-4 text-secondary" />
              Tool Life
            </CardTitle>
          </CardHeader>
          <CardContent>
            {twinData.toolWear ? (
              <>
                <div className="text-3xl font-bold text-secondary mb-2">
                  {twinData.toolWear.remainingLife}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Failure risk: {twinData.toolWear.failureRisk}%
                </p>
                <p className="text-xs text-muted-foreground">
                  Est. {twinData.toolWear.timeUntilFailure} remaining
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No tool data</p>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              onClick={() => setLocation("/tool-life-betting")}
            >
              Predict Wear
            </Button>
          </CardContent>
        </Card>

        {/* Current Material */}
        <Card className="glass-panel border-l-4 border-l-accent">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Package className="h-4 w-4 text-accent" />
              Material
            </CardTitle>
          </CardHeader>
          <CardContent>
            {twinData.currentMaterial ? (
              <>
                <div className="text-xl font-bold text-accent mb-2">
                  {twinData.currentMaterial}
                </div>
                <p className="text-xs text-muted-foreground">
                  Identified via Material Whisperer
                </p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No material data</p>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-3"
              onClick={() => setLocation("/material-whisperer")}
            >
              Identify Material
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Health Timeline */}
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-primary" />
            Health Timeline (30 Days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={twinData.acousticHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={(ts) => new Date(ts).toLocaleDateString()}
                stroke="#666"
              />
              <YAxis domain={[0, 100]} stroke="#666" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                labelFormatter={(ts) => new Date(ts).toLocaleString()}
              />
              <Line 
                type="monotone" 
                dataKey="healthScore" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Last Shift Handover */}
      {twinData.lastHandover && (
        <Card className="glass-panel border-l-4 border-l-accent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-accent" />
              Last Shift Handover
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Technician:</span>
              <span className="font-tech">{twinData.lastHandover.technician}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Time:</span>
              <span className="font-tech">
                {new Date(twinData.lastHandover.timestamp).toLocaleString()}
              </span>
            </div>
            <Separator />
            <p className="text-sm">{twinData.lastHandover.notes}</p>
            {twinData.lastHandover.flags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {twinData.lastHandover.flags.map((flag, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {flag}
                  </Badge>
                ))}
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={() => setLocation("/shift-handover")}
            >
              New Handover
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Findings */}
      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Findings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {twinData.recentFindings.length > 0 ? (
            twinData.recentFindings.map((finding, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-3 bg-card/50 rounded-lg"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${
                          finding.severity === 'high' ? 'border-destructive text-destructive' :
                          finding.severity === 'medium' ? 'border-secondary text-secondary' :
                          'border-primary text-primary'
                        }`}
                      >
                        {finding.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-tech">
                        {new Date(finding.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm">{finding.description}</p>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent findings
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recommendations */}
      {twinData.recommendations.length > 0 && (
        <Card className="glass-panel bg-primary/5 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <AlertTriangle className="h-5 w-5" />
              Recommended Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {twinData.recommendations.map((rec, idx) => (
                <li key={idx} className="text-sm flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
