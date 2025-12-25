
import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, CheckCircle, ArrowRight, Share2, Save, Activity } from "lucide-react";
import { motion } from "framer-motion";

interface SpectrogramData {
  width: number;
  height: number;
  data: number[];
  peakFrequencies: Array<{ frequency: number; magnitude: number }>;
  maxFrequency: number;
  timeSlices: number;
}

export default function Analysis() {
  const [step, setStep] = useState<"result" | "socratic">("result");
  const [spectrogramData, setSpectrogramData] = useState<SpectrogramData | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Load spectrogram data from sessionStorage
    const dataStr = sessionStorage.getItem('spectrogramData');
    if (dataStr) {
      const data = JSON.parse(dataStr) as SpectrogramData;
      setSpectrogramData(data);
      
      // Draw on canvas
      if (canvasRef.current && data) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = data.width;
          canvas.height = data.height;
          const imageData = ctx.createImageData(data.width, data.height);
          imageData.data.set(new Uint8ClampedArray(data.data));
          ctx.putImageData(imageData, 0, 0);
        }
      }
    }
  }, []);

  // Calculate health score based on peak frequencies
  const calculateHealthScore = (): number => {
    if (!spectrogramData || spectrogramData.peakFrequencies.length === 0) {
      return 75; // Default
    }
    
    // Simple heuristic: too many peaks or very high magnitude peaks indicate issues
    const avgMagnitude = spectrogramData.peakFrequencies.reduce((sum, p) => sum + p.magnitude, 0) / spectrogramData.peakFrequencies.length;
    const score = Math.max(20, 100 - (avgMagnitude / 255) * 50);
    return Math.round(score);
  };

  const healthScore = calculateHealthScore();
  const status = healthScore > 80 ? "Healthy" : healthScore > 60 ? "Anomaly Detected" : "Critical";
  const primaryIssue = spectrogramData?.peakFrequencies[0] 
    ? `Peak at ${spectrogramData.peakFrequencies[0].frequency.toFixed(0)}Hz detected`
    : "Analyzing patterns...";
  
  return (
    <div className="space-y-6 pb-20">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link href="/">
           <Button variant="ghost" size="sm" className="font-tech text-xs text-muted-foreground hover:text-primary">
            &lt; BACK TO SCAN
           </Button>
        </Link>
        <div className="font-tech text-xs text-muted-foreground">ID: #{Date.now().toString(36).toUpperCase()}</div>
      </div>

      {step === "result" && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Spectrogram Display */}
          <Card className="glass-panel overflow-hidden">
            <CardHeader>
              <CardTitle className="text-sm font-tech uppercase tracking-widest text-muted-foreground">
                Spectrogram Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <canvas 
                ref={canvasRef} 
                className="w-full h-auto rounded-md border border-white/10"
                style={{ imageRendering: 'pixelated' }}
              />
              <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-tech">
                <div className="bg-card/40 p-2 rounded">
                  <div className="text-muted-foreground">Max Freq</div>
                  <div className="text-primary font-bold">
                    {spectrogramData ? `${(spectrogramData.maxFrequency / 1000).toFixed(1)}kHz` : 'N/A'}
                  </div>
                </div>
                <div className="bg-card/40 p-2 rounded">
                  <div className="text-muted-foreground">Duration</div>
                  <div className="text-primary font-bold">
                    {spectrogramData ? `${(spectrogramData.timeSlices * 0.05).toFixed(1)}s` : 'N/A'}
                  </div>
                </div>
                <div className="bg-card/40 p-2 rounded">
                  <div className="text-muted-foreground">Peaks Found</div>
                  <div className="text-primary font-bold">
                    {spectrogramData?.peakFrequencies.length || 0}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Main Score Card */}
          <Card className="glass-panel overflow-hidden border-t-4 border-t-secondary relative">
            <div className="absolute top-0 right-0 p-3 opacity-20">
               <Activity className="w-24 h-24 text-secondary" />
            </div>
            
            <CardContent className="pt-6 text-center space-y-4 relative z-10">
              <div className="inline-flex flex-col items-center justify-center">
                 <div className="text-5xl font-bold text-white tabular-nums tracking-tighter">
                   {healthScore}
                   <span className="text-lg text-muted-foreground ml-1">/100</span>
                 </div>
                 <div className="text-secondary font-tech text-sm uppercase tracking-widest mt-1">
                   Health Score
                 </div>
              </div>
              
              <div className="bg-secondary/10 border border-secondary/20 rounded-md p-3">
                 <div className="flex items-center justify-center gap-2 text-secondary font-bold">
                   {status === "Healthy" ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                   {status}
                 </div>
              </div>
            </CardContent>
          </Card>

          {/* Peak Frequencies */}
          <div className="space-y-3">
            <h3 className="font-tech text-sm text-muted-foreground uppercase tracking-widest pl-1">
              Detected Frequencies
            </h3>
            
            {spectrogramData?.peakFrequencies.slice(0, 3).map((peak, idx) => (
              <Card key={idx} className="bg-card/40 border-white/5">
                <CardContent className="p-4 flex items-start gap-4">
                   <div className={`h-10 w-10 rounded-full ${idx === 0 ? 'bg-secondary/20' : 'bg-primary/20'} flex items-center justify-center shrink-0`}>
                     <span className={`font-bold ${idx === 0 ? 'text-secondary' : 'text-primary'} text-lg`}>
                       {idx === 0 ? '!' : '✓'}
                     </span>
                   </div>
                   <div>
                     <h4 className="font-bold text-foreground">
                       Peak at {peak.frequency.toFixed(0)}Hz
                     </h4>
                     <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                       Magnitude: {peak.magnitude.toFixed(0)}/255
                       {peak.frequency > 500 && peak.frequency < 1500 && " - Possible bearing signature"}
                       {peak.frequency > 50 && peak.frequency < 70 && " - Line frequency detected"}
                     </p>
                   </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button 
            className="w-full h-12 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary))]"
            onClick={() => setStep("socratic")}
          >
            Start Diagnosis Assistant <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </motion.div>
      )}

      {step === "socratic" && (
        <SocraticAssistant onBack={() => setStep("result")} />
      )}

    </div>
  );
}

function SocraticAssistant({ onBack }: { onBack: () => void }) {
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
                <p className="text-lg font-medium leading-relaxed">
                  "{questions[qIndex].q}"
                </p>
                <div className="space-y-3">
                  {questions[qIndex].options.map((opt, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="w-full justify-start text-left h-auto py-3 border-white/10 hover:border-accent hover:bg-accent/10 hover:text-accent"
                      onClick={handleAnswer}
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
               <h3 className="text-xl font-bold">Recommended Action</h3>
               <p className="text-muted-foreground">
                 Based on your input and frequency analysis, this is likely a <strong>Stage 2 Bearing Fault</strong>. 
               </p>
               <div className="bg-accent/10 p-4 rounded-lg border border-accent/20 text-left">
                 <h4 className="font-bold text-accent mb-2 text-sm uppercase tracking-wider">Prescription:</h4>
                 <ul className="list-disc list-inside space-y-1 text-sm">
                   <li>Check oil level in gear housing immediately.</li>
                   <li>Schedule bearing replacement within 48 hours.</li>
                   <li>Reduce RPM by 20% to prevent further damage.</li>
                 </ul>
               </div>
               <div className="flex gap-2 pt-4">
                 <Button className="flex-1" variant="outline" onClick={onBack}>Back</Button>
                 <Button className="flex-1 bg-accent text-white hover:bg-accent/90">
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
