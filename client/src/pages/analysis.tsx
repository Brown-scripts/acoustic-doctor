import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, CheckCircle, ArrowRight, Save, Download, AlertCircle, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { DiagnosticEngine, DiagnosticResult, MachinePreset } from "@/lib/diagnosticEngine";
import { StorageManager } from "@/lib/storageManager";
import { useToast } from "@/hooks/use-toast";
import { FeedbackDialog } from "@/components/feedback-dialog";
import { Badge } from "@/components/ui/badge";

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
  const [diagnostic, setDiagnostic] = useState<DiagnosticResult | null>(null);
  const [preset, setPreset] = useState<MachinePreset | null>(null);
  const [machineName, setMachineName] = useState<string>('Unknown Machine');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(true);

  useEffect(() => {
    // Load data from sessionStorage
    const dataStr = sessionStorage.getItem('spectrogramData');
    const presetStr = sessionStorage.getItem('machinePreset');
    const nameStr = sessionStorage.getItem('machineName');
    const aiAnalysisStr = sessionStorage.getItem('aiAnalysis');

    if (dataStr) {
      const data = JSON.parse(dataStr) as SpectrogramData;
      setSpectrogramData(data);

      if (presetStr) {
        const presetData = JSON.parse(presetStr);
        setPreset(presetData);
      }

      if (nameStr) {
        setMachineName(nameStr);
      }

      if (aiAnalysisStr) {
        const aiData = JSON.parse(aiAnalysisStr);
        setAiAnalysis(aiData);
        setAnalyzing(false);
      } else {
        // Run initial diagnostic if no AI analysis is loaded
        const engine = new DiagnosticEngine();
        const result = engine.analyze(data.peakFrequencies, preset ? JSON.parse(presetStr) : undefined);
        setDiagnostic(result);
      }

      // Draw spectrogram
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

  useEffect(() => {
    if (spectrogramData && canvasRef.current && !aiAnalysis) {
      // Get base64 image
      const canvas = canvasRef.current;
      const imageBase64 = canvas.toDataURL('image/png').split(',')[1];

      // Get handover context if available
      const handoverAnalysisContext = sessionStorage.getItem('handoverAnalysisContext');
      const contextData = handoverAnalysisContext ? JSON.parse(handoverAnalysisContext) : null;

      // Call AI analysis with handover context
      fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spectrogramImage: imageBase64,
          peakFrequencies: spectrogramData.peakFrequencies,
          machineType: preset?.type || 'generic',
          handoverContext: contextData ? 
            `Machine: ${contextData.machineId}\nShift Notes: ${contextData.shiftNotes}\nConcern: ${contextData.acousticConcern}` 
            : undefined
        })
      })
      .then(res => res.json())
      .then(data => {
        setAiAnalysis(data);
        sessionStorage.setItem('aiAnalysis', JSON.stringify(data));
        setAnalyzing(false);
      })
      .catch(err => {
        console.error('AI analysis failed:', err);
        setAnalyzing(false);
      });
    }
  }, [spectrogramData]);


  const handleSave = () => {
    if (!spectrogramData || !diagnostic) return;

    const record = StorageManager.saveScan({
      machineType: preset?.type || 'generic',
      machineName,
      healthScore: diagnostic.healthScore,
      status: diagnostic.status,
      spectrogramData,
      findings: diagnostic.findings,
      recommendations: diagnostic.recommendations
    });

    toast({
      title: "Scan Saved",
      description: `Saved as ${record.id}`,
    });
  };

  const handleExport = () => {
    if (!diagnostic) return;

    const report = `
ACOUSTIC DOCTOR - DIAGNOSTIC REPORT
====================================
Machine: ${machineName}
Type: ${preset?.name || 'Generic'}
Date: ${new Date().toLocaleString()}
Scan ID: ${Date.now().toString(36).toUpperCase()}

HEALTH SCORE: ${diagnostic.healthScore}/100
STATUS: ${diagnostic.status.toUpperCase()}

PRIMARY ISSUE:
${diagnostic.primaryIssue}

FINDINGS:
${diagnostic.findings.map((f, i) => `${i + 1}. [${f.severity.toUpperCase()}] ${f.description}`).join('\n')}

RECOMMENDATIONS:
${diagnostic.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}

FREQUENCY ANALYSIS:
${spectrogramData?.peakFrequencies.map(p => `- ${p.frequency.toFixed(0)}Hz (Magnitude: ${p.magnitude.toFixed(0)})`).join('\n')}
====================================
Generated by Acoustic Doctor
    `.trim();

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acoustic_doctor_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Report Exported",
      description: "Diagnostic report downloaded",
    });
  };

  const getStatusColor = (status: string) => {
    if (status === 'healthy') return 'text-primary border-primary/20 bg-primary/10';
    if (status === 'warning') return 'text-secondary border-secondary/20 bg-secondary/10';
    if (status === 'critical') return 'text-destructive border-destructive/20 bg-destructive/10';
    return '';
  };

  const healthScore = aiAnalysis?.healthScore || diagnostic?.healthScore || 75;
  const status = aiAnalysis?.status || diagnostic?.status || "warning";
  const primaryIssue = aiAnalysis?.primaryIssue || diagnostic?.primaryIssue || "Analyzing patterns...";

  // Check for handover context
  const handoverContext = sessionStorage.getItem('handoverContext');
  const isHandoverScan = !!handoverContext;

  return (
    <div className="flex flex-col h-full gap-6 py-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tighter">
          Diagnostic <span className="text-primary">Analysis</span>
        </h1>
        <p className="text-muted-foreground text-sm font-tech uppercase tracking-widest">
          AI-Powered Machinery Health Report
        </p>
        {isHandoverScan && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Badge variant="secondary" className="mt-2 bg-accent/20 text-accent border-accent/50">
              🔗 Handover-Triggered Scan
            </Badge>
          </motion.div>
        )}
      </div>

      {step === "result" && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Machine Info */}
          <Card className="glass-panel border-l-4 border-l-primary/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-lg">{machineName}</div>
                  <div className="text-xs text-muted-foreground font-tech">
                    {preset?.name || 'Generic Machine'} • {new Date().toLocaleString()}
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-tech font-bold ${getStatusColor(status)}`}>
                  {status.toUpperCase()}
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
                   {status === "healthy" ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                   {primaryIssue}
                 </div>
              </div>
            </CardContent>
          </Card>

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

          {/* Findings */}
          <div className="space-y-3">
            <h3 className="font-tech text-sm text-muted-foreground uppercase tracking-widest pl-1">
              Diagnostic Findings
            </h3>

            {(aiAnalysis?.findings || diagnostic?.findings || []).map((finding: any, idx: number) => (
              <Card key={idx} className={`border-l-4 ${
                finding.severity === 'high' ? 'border-l-destructive bg-destructive/5' :
                finding.severity === 'medium' ? 'border-l-secondary bg-secondary/5' :
                'border-l-primary/30 bg-card/40'
              }`}>
                <CardContent className="p-4 flex items-start gap-4">
                   <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                     finding.severity === 'high' ? 'bg-destructive/20 text-destructive' :
                     finding.severity === 'medium' ? 'bg-secondary/20 text-secondary' :
                     'bg-primary/20 text-primary'
                   }`}>
                     {finding.severity === 'high' ? <AlertCircle className="h-5 w-5" /> :
                      finding.severity === 'medium' ? <AlertTriangle className="h-5 w-5" /> :
                      <CheckCircle className="h-5 w-5" />}
                   </div>
                   <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1">
                       <h4 className="font-bold text-foreground">{finding.description}</h4>
                       <span className={`text-xs font-tech px-2 py-0.5 rounded ${
                         finding.severity === 'high' ? 'bg-destructive/20 text-destructive' :
                         finding.severity === 'medium' ? 'bg-secondary/20 text-secondary' :
                         'bg-primary/20 text-primary'
                       }`}>
                         {finding.severity.toUpperCase()}
                       </span>
                     </div>
                     <p className="text-sm text-muted-foreground">
                       Frequency: {finding.frequency.toFixed(0)}Hz | Magnitude: {finding.magnitude.toFixed(0)}/255
                     </p>
                   </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Recommendations */}
          <Card className="glass-panel border-accent/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-accent text-sm uppercase tracking-widest font-tech">
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {(aiAnalysis?.recommendations || diagnostic?.recommendations || []).map((rec: string, idx: number) => (
                <div key={idx} className="text-sm leading-relaxed">
                  {rec}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-3">
            <Button 
              className="w-full h-12 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_-5px_hsl(var(--primary))]"
              onClick={() => setStep("socratic")}
              disabled={analyzing}
            >
              Interactive Diagnosis <ArrowRight className="ml-2 h-5 w-5" />
            </Button>

            <FeedbackDialog
              diagnosisId={Date.now().toString()}
              faultType={primaryIssue}
            />
          </div>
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
  const [answers, setAnswers] = useState<Array<{ question: string; answer: string }>>([]);
  const [finalDiagnosis, setFinalDiagnosis] = useState<any>(null);

  const spectrogramData = JSON.parse(sessionStorage.getItem('spectrogramData') || '{}');
  const aiAnalysis = JSON.parse(sessionStorage.getItem('aiAnalysis') || '{}');

  const questions = aiAnalysis?.socraticQuestions || [
    {
      question: "Does the machine vibrate more when you increase the RPM?",
      options: ["Yes, noticeably", "No, it's constant", "I'm not sure"],
      context: "rpm-vibration"
    }
  ];

  const handleAnswer = async (answer: string) => {
    const newAnswers = [...answers, { question: questions[qIndex].question, answer }];
    setAnswers(newAnswers);

    if (qIndex < questions.length - 1) {
      setQIndex(prev => prev + 1);
    } else {
      // Get final diagnosis
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const imageBase64 = canvas.toDataURL('image/png').split(',')[1];
        const response = await fetch('/api/refine-diagnosis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            spectrogramImage: imageBase64,
            peakFrequencies: spectrogramData.peakFrequencies,
            questionsAndAnswers: newAnswers
          })
        });
        const diagnosis = await response.json();
        setFinalDiagnosis(diagnosis);
      }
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
             AI Diagnostic Assistant
           </CardTitle>
         </CardHeader>
         <CardContent className="space-y-6">
           {!finished ? (
             <>
                <div className="text-xs font-tech text-muted-foreground">
                  Question {qIndex + 1} of {questions.length}
                </div>
                <p className="text-lg font-medium leading-relaxed">
                  {questions[qIndex].question}
                </p>
                <div className="space-y-3">
                  {questions[qIndex].options.map((opt, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      className="w-full justify-start text-left h-auto py-3 border-white/10 hover:border-accent hover:bg-accent/10 hover:text-accent"
                      onClick={() => handleAnswer(opt)}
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
                 Based on your input and frequency analysis, this is likely a <strong>{finalDiagnosis?.faultType || 'Stage 2 Bearing Fault'}</strong>. 
               </p>
               <div className="bg-accent/10 p-4 rounded-lg border border-accent/20 text-left">
                 <h4 className="font-bold text-accent mb-2 text-sm uppercase tracking-wider">Prescription:</h4>
                 <ul className="list-disc list-inside space-y-1 text-sm">
                   {(finalDiagnosis?.prescriptions || [
                     'Check oil level in gear housing immediately.',
                     'Schedule bearing replacement within 48 hours.',
                     'Reduce RPM by 20% to prevent further damage.'
                   ]).map((prescription: string, i: number) => (
                     <li key={i}>{prescription}</li>
                   ))}
                 </ul>
               </div>
               <div className="text-xs font-tech text-muted-foreground">
                 Confidence Level: {finalDiagnosis?.confidence || 'Medium'}
               </div>
               <div className="flex gap-2 pt-4">
                 <Button className="flex-1" variant="outline" onClick={onBack}>
                   View Report
                 </Button>
               </div>
             </div>
           )}
         </CardContent>
       </Card>
    </motion.div>
  );
}