
import { useState, useRef } from "react";
import { Camera, Upload, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

interface AlloyAnalysis {
  alloyType: string;
  confidence: number;
  characteristics: string[];
  cuttingSpeeds: {
    roughing: string;
    finishing: string;
  };
  feedRates: {
    roughing: string;
    finishing: string;
  };
  toolRecommendations: string[];
  warnings: string[];
}

export default function MaterialWhisperer() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AlloyAnalysis | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const { toast } = useToast();
  const [_, setLocation] = useLocation();

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please use file upload instead.",
        variant: "destructive"
      });
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg');
        setImage(imageData);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      setCameraActive(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;

    setAnalyzing(true);
    try {
      const base64Image = image.split(',')[1];
      const response = await fetch('/api/analyze-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image })
      });

      const data = await response.json();
      setAnalysis(data);
      toast({
        title: "Analysis Complete",
        description: `Identified as ${data.alloyType}`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Could not analyze material. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setAnalysis(null);
    stopCamera();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-tech font-bold">Material Whisperer</h1>
          <p className="text-sm text-muted-foreground">AI-Powered Alloy Identification</p>
        </div>
      </div>

      {!image && !cameraActive && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest font-tech text-primary">
                Capture Material Sample
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full h-14 text-lg"
                onClick={startCamera}
              >
                <Camera className="mr-2 h-5 w-5" />
                Use Camera
              </Button>
              <Button 
                variant="outline" 
                className="w-full h-14 text-lg"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mr-2 h-5 w-5" />
                Upload Photo
              </Button>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden"
                onChange={handleFileUpload}
              />
            </CardContent>
          </Card>

          <Card className="glass-panel border-accent/30">
            <CardHeader>
              <CardTitle className="text-xs uppercase tracking-widest font-tech">
                Tips for Best Results
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <p>• Clean the metal surface before photographing</p>
              <p>• Ensure good lighting (natural light preferred)</p>
              <p>• Capture close-up showing grain structure</p>
              <p>• Include any visible oxidation or patina</p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {cameraActive && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <div className="relative rounded-lg overflow-hidden">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline
              className="w-full h-auto"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={capturePhoto} className="flex-1 h-14">
              <Camera className="mr-2" /> Capture
            </Button>
            <Button variant="outline" onClick={stopCamera} className="flex-1 h-14">
              Cancel
            </Button>
          </div>
        </motion.div>
      )}

      {image && !analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <img src={image} alt="Material sample" className="w-full rounded-lg" />
          <div className="flex gap-2">
            <Button 
              onClick={analyzeImage} 
              disabled={analyzing}
              className="flex-1 h-14 text-lg"
            >
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Identify Material"
              )}
            </Button>
            <Button variant="outline" onClick={reset} className="h-14">
              Retake
            </Button>
          </div>
        </motion.div>
      )}

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <img src={image!} alt="Material sample" className="w-full rounded-lg opacity-50" />

          <Card className="glass-panel border-primary/50">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="text-xl font-tech">{analysis.alloyType}</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round(analysis.confidence * 100)}% confidence
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-sm font-tech uppercase tracking-widest text-accent mb-2">
                  Characteristics
                </h3>
                <ul className="space-y-1 text-sm">
                  {analysis.characteristics.map((char, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      {char}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-tech uppercase tracking-widest text-accent mb-2">
                    Cutting Speeds
                  </h3>
                  <p className="text-sm">Roughing: {analysis.cuttingSpeeds.roughing}</p>
                  <p className="text-sm">Finishing: {analysis.cuttingSpeeds.finishing}</p>
                </div>
                <div>
                  <h3 className="text-sm font-tech uppercase tracking-widest text-accent mb-2">
                    Feed Rates
                  </h3>
                  <p className="text-sm">Roughing: {analysis.feedRates.roughing}</p>
                  <p className="text-sm">Finishing: {analysis.feedRates.finishing}</p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-tech uppercase tracking-widest text-accent mb-2">
                  Tool Recommendations
                </h3>
                <ul className="space-y-1 text-sm">
                  {analysis.toolRecommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-primary">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>

              {analysis.warnings.length > 0 && (
                <div className="border border-yellow-500/30 bg-yellow-500/10 rounded-lg p-3">
                  <h3 className="text-sm font-tech uppercase tracking-widest text-yellow-500 mb-2">
                    ⚠ Warnings
                  </h3>
                  <ul className="space-y-1 text-sm">
                    {analysis.warnings.map((warning, idx) => (
                      <li key={idx}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={reset} variant="outline" className="w-full h-12">
            Analyze Another Material
          </Button>
        </motion.div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
