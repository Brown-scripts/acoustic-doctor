import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface AudioVisualizerProps {
  isRecording: boolean;
  className?: string;
}

export function AudioVisualizer({ isRecording, className }: AudioVisualizerProps) {
  // Generate random heights for the bars
  const bars = Array.from({ length: 32 }, (_, i) => i);

  return (
    <div className={`flex items-end justify-center gap-[2px] h-32 w-full ${className}`}>
      {bars.map((i) => (
        <VisualizerBar key={i} index={i} isRecording={isRecording} />
      ))}
    </div>
  );
}

function VisualizerBar({ index, isRecording }: { index: number; isRecording: boolean }) {
  return (
    <motion.div
      className="w-1.5 rounded-full bg-primary/80"
      initial={{ height: "10%" }}
      animate={{
        height: isRecording 
          ? [
              `${10 + Math.random() * 20}%`, 
              `${30 + Math.random() * 70}%`, 
              `${10 + Math.random() * 20}%`
            ] 
          : "10%",
        opacity: isRecording ? 1 : 0.3,
        backgroundColor: isRecording ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"
      }}
      transition={{
        duration: 0.4,
        repeat: isRecording ? Infinity : 0,
        repeatType: "reverse",
        delay: index * 0.02,
        ease: "easeInOut"
      }}
    />
  );
}
