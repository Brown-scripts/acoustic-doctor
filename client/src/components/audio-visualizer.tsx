import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface AudioVisualizerProps {
  isRecording: boolean;
  className?: string;
  frequencyData?: Uint8Array | null;
}

export function AudioVisualizer({ isRecording, className, frequencyData }: AudioVisualizerProps) {
  const bars = Array.from({ length: 32 }, (_, i) => i);
  const [barHeights, setBarHeights] = useState<number[]>(new Array(32).fill(10));

  useEffect(() => {
    if (!isRecording || !frequencyData) {
      setBarHeights(new Array(32).fill(10));
      return;
    }

    const updateBars = () => {
      // Sample frequency data evenly across the spectrum
      const samplesPerBar = Math.floor(frequencyData.length / 32);
      const heights = bars.map((_, i) => {
        const startIdx = i * samplesPerBar;
        const endIdx = startIdx + samplesPerBar;
        let sum = 0;
        for (let j = startIdx; j < endIdx && j < frequencyData.length; j++) {
          sum += frequencyData[j];
        }
        const avg = sum / samplesPerBar;
        // Map 0-255 to 10-100 (percentage)
        return 10 + (avg / 255) * 90;
      });
      setBarHeights(heights);
    };

    const interval = setInterval(updateBars, 50);
    return () => clearInterval(interval);
  }, [isRecording, frequencyData]);

  return (
    <div className={`flex items-end justify-center gap-[2px] h-32 w-full ${className}`}>
      {bars.map((i) => (
        <VisualizerBar 
          key={i} 
          index={i} 
          isRecording={isRecording} 
          height={barHeights[i]} 
        />
      ))}
    </div>
  );
}

function VisualizerBar({ index, isRecording, height }: { index: number; isRecording: boolean; height: number }) {
  return (
    <motion.div
      className="w-1.5 rounded-full"
      style={{
        backgroundColor: isRecording ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"
      }}
      animate={{
        height: `${height}%`,
        backgroundColor: isRecording ? '#00c2c2' : '#71717a',
      }}
      transition={{
        duration: 0.1,
        ease: "easeOut"
      }}
    />
  );
}