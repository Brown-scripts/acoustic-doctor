import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, ArrowRight, Save, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export default function Analysis() {
  const [step, setStep] = useState<"result" | "socratic">("result");
  const [_, setLocation] = useLocation();

  const healthScore = 65;
  const status = "Anomaly Detected";
  const primaryIssue = "Bearing Wear (Early Stage)";
  
  const saveScanMutation = useMutation({
    mutationFn: async (scanData: any) => {
      const response = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scanData),
      });
      if (!response.ok) throw new Error("Failed to save scan");
      return response.json();
    },
    onSuccess: () => {
      toast.success("Scan saved successfully!");
      setLocation("/history");
    },
    onError: () => {
      toast.error("Failed to save scan");
    },
  });

  const handleSave = () => {
    saveScanMutation.mutate({
      machineName: "CNC Lathe #4",
      healthScore,
      status,
      primaryIssue,
      details: {
        detectedFrequencies: [800, 1200],
        recommendations: [
          "Check oil level in gear housing immediately",
          "Schedule bearing replacement within 48 hours",
          "Reduce RPM by 20% to prevent further damage"
        ]
      }
    });
  };
  
  return (
    <div className="space-y-6 pb-20">
      
      <div className="flex items-center justify-between">
        <Link href="/">
           <Button variant="ghost" size="sm" className="font-tech text-xs text-muted-foreground hover:text-primary" data-testid="button-back">
            &lt; BACK TO SCAN
           </Button>
        </Link>
        <div className="font-tech text-xs text-muted-foreground" data-testid="text-scan-id">ID: #8X-9921</div>
      </div>

      {step === "result" && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <Card className="glass-panel overflow-hidden border-t-4 border-t-secondary relative">
            <div className="absolute top-0 right-0 p-3 opacity-20">
               <Activity className="w-24 h-24 text-secondary" />
            </div>
            
            <CardContent className="pt-6 text-center space-y-4 relative z-10">
              <div className="inline-flex flex-col items-center justify-center">
                 <div className="text-5xl font-bold text-white tabular-nums tracking-tighter" data-testid="text-health-score">
                   {healthScore}
                   <span className="text-lg text-muted-foreground ml-1">/100</span>
                 </div>
                 <div className="text-secondary font-tech text-sm uppercase tracking-widest mt-1">
                   Health Score
                 </div>
              </div>
              
              <div className="bg-secondary/10 border border-secondary/20 rounded-md p-3">
                 <div className="flex items-center justify-center gap-2 text-secondary font-bold" data-testid="text-status">
                   <AlertTriangle className="h-5 w-5" />
                   {status}
                 </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h3 className="font-tech text-sm text-muted-foreground uppercase tracking-widest pl-1">
              Detected Signatures
            </h3>
            
            <Card className="bg-card/40 border-white/5">
              <CardContent className="p-4 flex items-start gap-4">
                 <div className="h-10 w-10 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                   <span className="font-bold text-secondary text-lg">!</span>
                 </div>
                 <div>
                   <h4 className="font-bold text-foreground" data-testid="text-primary-issue">{primaryIssue}</h4>
                   <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                     Harmonic peaks detected at 800Hz and 1.2kHz suggesting friction in the outer race.
                   </p>
                 </div>
              </CardContent>
            </Card>

             <Card className="bg-card/40 border-white/5 opacity-60">
              <CardContent className="p-4 flex items-start gap-4">
                 <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                   <CheckCircle className="h-5 w-5 text-primary" />
                 </div>
                 <div>
                   <h4 className="font-bold text-foreground">Motor Winding</h4>
                   <p className="text-sm text-muted-foreground mt-1">
                     Base frequency stable at 60Hz. No insulation degradation detected.
                   </p>
                 </div>
              </CardContent>
            </Card>
          </div>

          <Button 
            className="w-full h-12 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary))]"
            onClick={() => setStep("socratic")}
            data-testid="button-start-assistant"
          >
            Start Diagnosis Assistant <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </motion.div>
      )}

      {step === "socratic" && (
        <SocraticAssistant onBack={() => setStep("result")} onSave={handleSave} />
      )}

    </div>
  );
}

function SocraticAssistant({ onBack, onSave }: { onBack: () => void; onSave: () => void }) {
  const [qIndex, setQIndex] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = [
    {
      q: "I hear a metallic rhythmic clicking. Does the machine vibrate more when you increase the RPM?",
      options: ["Yes, noticeably", "No, it's constant", "I'm not sure"]
    },
    {
      q: "When did you last lubricate the spindle bearings?",
      options: ["Within last week", "Over a month ago", "Never"]
    }
  ];

  const handleAnswer = () => {
    if (qIndex < questions.length - 1) {
      setQIndex(prev => prev + 1);
    } else {
      setFinished(true);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
       <Card className="glass-panel border-accent/50">
         <CardHeader>
           <CardTitle className="flex items-center gap-2 text-accent">
             <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
             AI Assistant
           </CardTitle>
         </CardHeader>
         <CardContent className="space-y-6">
           {!finished ? (
             <>
                <p className="text-lg font-medium leading-relaxed" data-testid="text-assistant-question">
                  "{questions[qIndex].q}"
                </p>
                <div className="space-y-3">
                  {questions[qIndex].options.map((opt, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="w-full justify-start text-left h-auto py-3 border-white/10 hover:border-accent hover:bg-accent/10 hover:text-accent"
                      onClick={handleAnswer}
                      data-testid={`button-answer-${i}`}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
             </>
           ) : (
             <div className="text-center space-y-4">
               <div className="h-16 w-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto">
                 <CheckCircle className="h-8 w-8 text-accent" />
               </div>
               <h3 className="text-xl font-bold" data-testid="text-recommendation-title">Recommended Action</h3>
               <p className="text-muted-foreground">
                 Based on your input, this is likely a <strong>Stage 2 Bearing Fault</strong>. 
               </p>
               <div className="bg-accent/10 p-4 rounded-lg border border-accent/20 text-left">
                 <h4 className="font-bold text-accent mb-2 text-sm uppercase tracking-wider">Prescription:</h4>
                 <ul className="list-disc list-inside space-y-1 text-sm" data-testid="list-recommendations">
                   <li>Check oil level in gear housing immediately.</li>
                   <li>Schedule bearing replacement within 48 hours.</li>
                   <li>Reduce RPM by 20% to prevent further damage.</li>
                 </ul>
               </div>
               <div className="flex gap-2 pt-4">
                 <Button className="flex-1" variant="outline" onClick={onBack} data-testid="button-back-to-result">Back</Button>
                 <Button className="flex-1 bg-accent text-white hover:bg-accent/90" onClick={onSave} data-testid="button-save-scan">
                   <Save className="mr-2 h-4 w-4" /> Save Log
                 </Button>
               </div>
             </div>
           )}
         </CardContent>
       </Card>
    </motion.div>
  );
}
