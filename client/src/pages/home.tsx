import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { AudioVisualizer } from "@/components/audio-visualizer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Loader2, Settings } from "lucide-react";
import { AudioProcessor } from "@/lib/audioProcessor";
import { SpectrogramGenerator } from "@/lib/spectrogramGenerator";
import { MACHINE_PRESETS, MachinePreset } from "@/lib/diagnosticEngine";
import { useToast } from "@/components/ui/use-toast";
import { offlineManager } from "@/lib/offlineManager"; // Assuming you have this

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [_, setLocation] = useLocation();
  const [timer, setTimer] = useState(0);
  const [frequencyData, setFrequencyData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string>('generic');
  const [machineName, setMachineName] = useState<string>('');
  const [handoverContext, setHandoverContext] = useState<any>(null); // For handover context
  const [isOnline, setIsOnline] = useState(navigator.onLine); // Track online status

  const audioProcessorRef = useRef<AudioProcessor | null>(null);
  const spectrogramRef = useRef<SpectrogramGenerator | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const { toast } = useToast();

  // Get handover context from sessionStorage if available
  useEffect(() => {
    const context = sessionStorage.getItem('handoverContext');
    if (context) {
      setHandoverContext(JSON.parse(context));
    }
  }, []);


  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 0.1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  useEffect(() => {
    // Update frequency data for visualization
    if (isRecording && audioProcessorRef.current) {
      const updateFrequencyData = () => {
        const data = audioProcessorRef.current?.getFrequencyData();
        if (data) {
          setFrequencyData(new Uint8Array(data));

          // Add to spectrogram
          if (spectrogramRef.current && audioProcessorRef.current) {
            spectrogramRef.current.addFrequencyData(
              data,
              audioProcessorRef.current.getSampleRate()
            );
          }
        }
        animationFrameRef.current = requestAnimationFrame(updateFrequencyData);
      };
      updateFrequencyData();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRecording]);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Attempt to sync data when connection is restored
      offlineManager.syncScans();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);


  const handleToggleRecord = async () => {
    if (isRecording) {
      // Stop recording and start analyzing
      setIsRecording(false);
      setAnalyzing(true);

      // Generate spectrogram
      if (spectrogramRef.current && audioProcessorRef.current) {
        const spectrogramData = spectrogramRef.current.getImageData();
        const scanData = {
          width: spectrogramData.width,
          height: spectrogramData.height,
          data: Array.from(spectrogramData.data),
          peakFrequencies: spectrogramData.peakFrequencies,
          maxFrequency: spectrogramData.maxFrequency,
          timeSlices: spectrogramData.timeSlices
        };

        sessionStorage.setItem('spectrogramData', JSON.stringify(scanData));
        const preset = MACHINE_PRESETS.find(p => p.id === selectedPreset);
        sessionStorage.setItem('machinePreset', JSON.stringify(preset));
        const machineNameValue = machineName || handoverContext?.machineId || preset?.name || 'Unknown Machine';
        sessionStorage.setItem('machineName', machineNameValue);

        // Store handover context for AI analysis
        if (handoverContext) {
          sessionStorage.setItem('handoverAnalysisContext', JSON.stringify({
            machineId: handoverContext.machineId,
            shiftNotes: handoverContext.handoverReport?.technicalTranslation || '',
            acousticConcern: handoverContext.handoverReport?.entities?.acousticFlags?.find(
              (f: any) => f.machineId === handoverContext.machineId
            )?.concern || ''
          }));
        }

        // If offline, save to IndexedDB
        if (!isOnline) {
          await offlineManager.saveScanOffline({
            timestamp: Date.now(),
            machineName: machineNameValue,
            spectrogramData: scanData,
          });
          toast({
            title: "Saved Offline",
            description: "Scan saved locally. Will sync when online.",
          });
        }
      }

      // Clean up audio
      await audioProcessorRef.current?.stop();

      // Navigate to analysis
      setTimeout(() => {
        setLocation("/analysis");
      }, 1000);
    } else {
      // Start recording
      try {
        setError(null);
        audioProcessorRef.current = new AudioProcessor();
        spectrogramRef.current = new SpectrogramGenerator(800, 400);

        await audioProcessorRef.current.initialize();
        setIsRecording(true);
        setTimer(0);
      } catch (err) {
        console.error('Failed to start recording:', err);
        setError('Microphone access denied. Please allow microphone permissions.');
      }
    }
  };

  return (
    <div className="flex flex-col h-full justify-center items-center gap-8 py-8">

      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tighter">
          Acoustic<span className="text-primary">Doctor</span>
        </h1>
        <p className="text-muted-foreground text-sm font-tech uppercase tracking-widest">
          Listening for Anomalies
        </p>
        {!isOnline && (
          <Badge variant="destructive" className="animate-pulse">
            📡 Offline Mode
          </Badge>
        )}
        {handoverContext && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 space-y-1"
          >
            <Badge variant="secondary" className="bg-accent/20 text-accent border-accent/50">
              🔗 Handover-Triggered Scan
            </Badge>
            <p className="text-xs text-muted-foreground">
              Target: {handoverContext.machineId}
            </p>
          </motion.div>
        )}
      </div>

      <div className="relative w-full max-w-xs aspect-square flex items-center justify-center">
        {/* Pulsing rings */}
        <AnimatePresence>
          {isRecording && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-primary/20"
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.2, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                className="absolute inset-0 rounded-full bg-primary/20"
              />
            </>
          )}
        </AnimatePresence>

        {/* Main Recording Button */}
        <button
          onClick={handleToggleRecord}
          disabled={analyzing}
          className={`relative z-10 w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 group
            ${isRecording
              ? 'border-primary bg-primary/10 shadow-[0_0_50px_-10px_hsl(var(--primary))]'
              : 'border-muted bg-card hover:border-primary/50'
            }
          `}
        >
          {analyzing ? (
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
          ) : isRecording ? (
            <>
              <Square className="h-10 w-10 text-primary mb-2 fill-primary" />
              <span className="font-tech text-primary tabular-nums">
                {timer.toFixed(1)}s
              </span>
            </>
          ) : (
            <>
              <Mic className="h-12 w-12 text-foreground group-hover:text-primary transition-colors mb-2" />
              <span className="font-tech text-xs text-muted-foreground uppercase tracking-widest group-hover:text-primary">
                Tap to Listen
              </span>
            </>
          )}
        </button>
      </div>

      <div className="w-full max-w-sm space-y-4">
        {!isRecording && (
          <Card className="glass-panel p-4 bg-black/40">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-tech text-muted-foreground uppercase">
                <Settings className="h-3 w-3" />
                Machine Configuration
              </div>
              <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                <SelectTrigger className="w-full bg-card/60 border-white/10">
                  <SelectValue placeholder="Select machine type" />
                </SelectTrigger>
                <SelectContent>
                  {MACHINE_PRESETS.map(preset => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Machine name or ID (optional)"
                value={machineName}
                onChange={(e) => setMachineName(e.target.value)}
                className="bg-card/60 border-white/10"
              />
            </div>
          </Card>
        )}

        {error && (
          <Card className="glass-panel p-4 border-l-4 border-l-red-500 bg-red-950/40">
            <p className="text-sm text-red-400">{error}</p>
          </Card>
        )}

        <Card className="glass-panel p-4 border-l-4 border-l-primary/50 bg-black/40">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-tech text-muted-foreground uppercase">Live Signal</span>
            <span className="text-xs font-tech text-primary uppercase">
              {isRecording ? "Capturing..." : "Standby"}
            </span>
          </div>
          <AudioVisualizer isRecording={isRecording} className="h-16" frequencyData={frequencyData} />
        </Card>

        {analyzing && (
           <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
           >
             <p className="text-sm text-primary font-tech animate-pulse">
               &gt; Generating Spectrogram...
             </p>
             <p className="text-xs text-muted-foreground font-tech mt-1">
               &gt; Analyzing Frequencies [20Hz - 20kHz]...
             </p>
           </motion.div>
        )}
      </div>
    </div>
  );
}