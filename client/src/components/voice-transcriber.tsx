
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Square, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface VoiceTranscriberProps {
  onTranscriptionComplete: (transcript: string) => void;
  placeholder?: string;
}

export function VoiceTranscriber({ onTranscriptionComplete, placeholder = "Tap to start voice memo..." }: VoiceTranscriberProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.error("Speech recognition not supported");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + ' ';
        } else {
          interim += transcript;
        }
      }

      if (final) {
        setTranscript(prev => prev + final);
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      if (isListening) {
        recognition.start(); // Restart if we're still supposed to be listening
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript("");
      if (transcript) {
        onTranscriptionComplete(transcript);
      }
    } else {
      setTranscript("");
      setInterimTranscript("");
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative flex justify-center">
        <AnimatePresence>
          {isListening && (
            <>
              <motion.div
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-red-500/20"
              />
              <motion.div
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.2, opacity: 0 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                className="absolute inset-0 rounded-full bg-red-500/20"
              />
            </>
          )}
        </AnimatePresence>

        <button
          onClick={toggleListening}
          className={`relative z-10 w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 group
            ${isListening 
              ? 'border-red-500 bg-red-500/10 shadow-[0_0_50px_-10px_rgba(239,68,68,0.5)]' 
              : 'border-muted bg-card hover:border-red-500/50'
            }
          `}
        >
          {isListening ? (
            <Square className="h-8 w-8 text-red-500 fill-red-500" />
          ) : (
            <Mic className="h-10 w-10 text-foreground group-hover:text-red-500 transition-colors" />
          )}
        </button>
      </div>

      {(transcript || interimTranscript) && (
        <Card className="glass-panel border-l-4 border-l-red-500 bg-black/40">
          <CardContent className="p-4">
            <p className="text-sm leading-relaxed">
              <span className="text-foreground">{transcript}</span>
              <span className="text-muted-foreground italic">{interimTranscript}</span>
            </p>
          </CardContent>
        </Card>
      )}

      {!isListening && !transcript && (
        <p className="text-center text-sm text-muted-foreground font-tech">
          {placeholder}
        </p>
      )}
    </div>
  );
}
