import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AudioVisualizer } from "@/components/audio-visualizer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Loader2 } from "lucide-react";

export default function Home() {
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [_, setLocation] = useLocation();
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 0.1);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleToggleRecord = () => {
    if (isRecording) {
      // Stop recording and start analyzing
      setIsRecording(false);
      setAnalyzing(true);
      // Simulate analysis delay
      setTimeout(() => {
        setLocation("/analysis");
      }, 2000);
    } else {
      // Start recording
      setIsRecording(true);
      setTimer(0);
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
        <Card className="glass-panel p-4 border-l-4 border-l-primary/50 bg-black/40">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-tech text-muted-foreground uppercase">Live Signal</span>
            <span className="text-xs font-tech text-primary uppercase">
              {isRecording ? "Capturing..." : "Standby"}
            </span>
          </div>
          <AudioVisualizer isRecording={isRecording} className="h-16" />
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
