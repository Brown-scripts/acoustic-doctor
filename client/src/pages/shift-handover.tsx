
import { useState } from "react";
import { useLocation } from "wouter";
import { VoiceTranscriber } from "@/components/voice-transcriber";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Package, 
  Settings, 
  Stethoscope,
  ArrowRight,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

export default function ShiftHandover() {
  const [, setLocation] = useLocation();
  const [transcript, setTranscript] = useState("");
  const [processing, setProcessing] = useState(false);
  const [handoverReport, setHandoverReport] = useState<any>(null);

  const handleTranscriptionComplete = async (text: string) => {
    setTranscript(text);
    setProcessing(true);

    try {
      const response = await fetch('/api/process-handover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: text })
      });

      const report = await response.json();
      setHandoverReport(report);
    } catch (error) {
      console.error('Failed to process handover:', error);
    } finally {
      setProcessing(false);
    }
  };

  const handleAcousticScan = (machineId: string) => {
    sessionStorage.setItem('handoverContext', JSON.stringify({
      machineId,
      handoverReport,
      transcript
    }));
    setLocation('/');
  };

  return (
    <div className="flex flex-col h-full gap-6 py-8 px-4 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tighter">
          Shift <span className="text-red-500">Handover</span>
        </h1>
        <p className="text-muted-foreground text-sm font-tech uppercase tracking-widest">
          Voice-to-Technical Brief Translation
        </p>
      </div>

      {!handoverReport ? (
        <div className="space-y-6">
          <Card className="glass-panel bg-black/40">
            <CardContent className="p-6">
              <VoiceTranscriber 
                onTranscriptionComplete={handleTranscriptionComplete}
                placeholder="Tell me about your shift... any machine issues, parameter changes, or concerns?"
              />
            </CardContent>
          </Card>

          {processing && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-2"
            >
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm text-primary font-tech animate-pulse">
                &gt; Extracting Entities...
              </p>
              <p className="text-xs text-muted-foreground font-tech">
                &gt; Translating to Technical Language...
              </p>
            </motion.div>
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          {/* Technical Translation */}
          <Card className="glass-panel border-l-4 border-l-primary bg-black/40">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest font-tech text-primary">
                Technical Brief
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed">{handoverReport.technicalTranslation}</p>
            </CardContent>
          </Card>

          {/* Completed Tasks */}
          {handoverReport.completed.length > 0 && (
            <Card className="glass-panel bg-black/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Completed
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {handoverReport.completed.map((item: string, idx: number) => (
                  <div key={idx} className="text-sm flex items-start gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-1.5" />
                    {item}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Ongoing / Handover */}
          {handoverReport.ongoing.length > 0 && (
            <Card className="glass-panel border-l-4 border-l-secondary bg-black/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-secondary">
                  <Clock className="h-4 w-4" />
                  Ongoing / Handover
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {handoverReport.ongoing.map((item: string, idx: number) => (
                  <div key={idx} className="text-sm">{item}</div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Risks & Maintenance */}
          {handoverReport.risks.length > 0 && (
            <Card className="glass-panel border-l-4 border-l-destructive bg-destructive/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-destructive">
                  <AlertTriangle className="h-4 w-4" />
                  Risks / Maintenance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {handoverReport.risks.map((item: string, idx: number) => (
                  <div key={idx} className="text-sm">{item}</div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Machine Status */}
          {handoverReport.entities.machineStatus.length > 0 && (
            <Card className="glass-panel bg-black/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Settings className="h-4 w-4" />
                  Machine Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {handoverReport.entities.machineStatus.map((machine: any, idx: number) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-tech text-sm text-primary">{machine.machineId}</span>
                      <Badge variant={machine.status === 'running' ? 'default' : 'secondary'}>
                        {machine.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{machine.details}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Acoustic Flags */}
          {handoverReport.entities.acousticFlags.length > 0 && (
            <Card className="glass-panel border-l-4 border-l-accent bg-black/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm text-accent">
                  <Stethoscope className="h-4 w-4" />
                  Acoustic Doctor Required
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {handoverReport.entities.acousticFlags.map((flag: any, idx: number) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-tech text-sm text-accent">{flag.machineId}</p>
                        <p className="text-xs text-muted-foreground">{flag.concern}</p>
                      </div>
                      {flag.requiresScan && (
                        <Button
                          size="sm"
                          onClick={() => handleAcousticScan(flag.machineId)}
                          className="bg-accent text-accent-foreground hover:bg-accent/90"
                        >
                          Scan Now <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    {idx < handoverReport.entities.acousticFlags.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Inventory Alerts */}
          {handoverReport.entities.inventoryAlerts.length > 0 && (
            <Card className="glass-panel bg-black/40">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Package className="h-4 w-4" />
                  Inventory Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {handoverReport.entities.inventoryAlerts.map((alert: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span>{alert.item}</span>
                    <Badge variant={alert.urgency === 'high' ? 'destructive' : 'secondary'}>
                      {alert.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Button
            onClick={() => {
              setHandoverReport(null);
              setTranscript("");
            }}
            variant="outline"
            className="w-full"
          >
            New Handover
          </Button>
        </motion.div>
      )}
    </div>
  );
}
