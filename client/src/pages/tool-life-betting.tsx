
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, TrendingUp, Wrench, Calculator } from "lucide-react";
import { motion } from "framer-motion";

interface ToolPrediction {
  remainingLife: number;
  failureRisk: number;
  recommendation: string;
  wearFactors: Array<{ factor: string; impact: string }>;
  timeUntilFailure: string;
}

export default function ToolLifeBetting() {
  const [toolType, setToolType] = useState<string>("end_mill");
  const [material, setMaterial] = useState<string>("aluminum");
  const [hoursUsed, setHoursUsed] = useState<string>("");
  const [cuttingSpeed, setCuttingSpeed] = useState<string>("");
  const [feedRate, setFeedRate] = useState<string>("");
  const [prediction, setPrediction] = useState<ToolPrediction | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const calculateRisk = async () => {
    setAnalyzing(true);
    
    // Simulate analysis
    setTimeout(() => {
      const hours = parseFloat(hoursUsed) || 0;
      const speed = parseFloat(cuttingSpeed) || 0;
      const feed = parseFloat(feedRate) || 0;

      // Simple wear model (real version would use more complex physics)
      const baseLife = toolType === "end_mill" ? 20 : toolType === "drill" ? 15 : 25;
      const materialFactor = material === "aluminum" ? 1.2 : material === "steel" ? 0.8 : 0.6;
      const speedPenalty = speed > 500 ? 0.7 : 1.0;
      const feedPenalty = feed > 0.01 ? 0.8 : 1.0;

      const effectiveLife = baseLife * materialFactor * speedPenalty * feedPenalty;
      const remainingLife = Math.max(0, ((effectiveLife - hours) / effectiveLife) * 100);
      const failureRisk = 100 - remainingLife;

      const timeLeft = Math.max(0, effectiveLife - hours);

      setPrediction({
        remainingLife: Math.round(remainingLife),
        failureRisk: Math.round(failureRisk),
        recommendation: failureRisk > 70 
          ? "🔴 Replace immediately - high failure risk"
          : failureRisk > 40
          ? "🟡 Replace within next 2 hours"
          : "🟢 Continue operation - monitor closely",
        wearFactors: [
          { factor: "Total Hours", impact: `${hours}h / ${effectiveLife.toFixed(1)}h rated life` },
          { factor: "Cutting Speed", impact: speed > 500 ? "Above optimal (wear accelerated)" : "Within range" },
          { factor: "Feed Rate", impact: feed > 0.01 ? "Aggressive (increased stress)" : "Conservative" },
          { factor: "Material Hardness", impact: material === "titanium" ? "Severe wear expected" : "Moderate wear" }
        ],
        timeUntilFailure: failureRisk > 70 
          ? `${(timeLeft * 60).toFixed(0)} minutes` 
          : `${timeLeft.toFixed(1)} hours`
      });

      setAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="container max-w-4xl py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-primary font-tech">Tool-Life Betting Engine</h1>
        <p className="text-muted-foreground">
          Predictive tool wear analysis using physics-based models
        </p>
      </div>

      <Card className="glass-panel">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-accent" />
            Tool Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tool Type</Label>
              <Select value={toolType} onValueChange={setToolType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="end_mill">End Mill</SelectItem>
                  <SelectItem value="drill">Drill Bit</SelectItem>
                  <SelectItem value="face_mill">Face Mill</SelectItem>
                  <SelectItem value="insert">Carbide Insert</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Material Being Cut</Label>
              <Select value={material} onValueChange={setMaterial}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aluminum">Aluminum</SelectItem>
                  <SelectItem value="steel">Carbon Steel</SelectItem>
                  <SelectItem value="stainless">Stainless Steel</SelectItem>
                  <SelectItem value="titanium">Titanium</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Hours Used</Label>
              <Input 
                type="number" 
                placeholder="12.5" 
                value={hoursUsed}
                onChange={(e) => setHoursUsed(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Cutting Speed (SFM)</Label>
              <Input 
                type="number" 
                placeholder="400" 
                value={cuttingSpeed}
                onChange={(e) => setCuttingSpeed(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Feed Rate (IPT)</Label>
              <Input 
                type="number" 
                step="0.001"
                placeholder="0.008" 
                value={feedRate}
                onChange={(e) => setFeedRate(e.target.value)}
              />
            </div>
          </div>

          <Button 
            onClick={calculateRisk} 
            disabled={analyzing || !hoursUsed}
            className="w-full"
          >
            {analyzing ? "Calculating..." : "Calculate Failure Risk"}
          </Button>
        </CardContent>
      </Card>

      {prediction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card className={`glass-panel border-l-4 ${
            prediction.failureRisk > 70 ? 'border-l-red-500' :
            prediction.failureRisk > 40 ? 'border-l-yellow-500' :
            'border-l-green-500'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Failure Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Remaining Life</div>
                  <div className="text-4xl font-bold text-primary">
                    {prediction.remainingLife}%
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">Failure Risk</div>
                  <div className="text-4xl font-bold text-red-400">
                    {prediction.failureRisk}%
                  </div>
                </div>
              </div>

              <div className="p-4 bg-accent/10 rounded-lg border border-accent/30">
                <div className="font-tech text-accent mb-2">RECOMMENDATION</div>
                <p className="text-lg">{prediction.recommendation}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Estimated time until failure: {prediction.timeUntilFailure}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-accent" />
                  Wear Factors
                </h3>
                <div className="space-y-2">
                  {prediction.wearFactors.map((factor, idx) => (
                    <div key={idx} className="flex justify-between items-start p-3 bg-card/50 rounded-lg">
                      <span className="text-sm font-medium">{factor.factor}</span>
                      <span className="text-sm text-muted-foreground">{factor.impact}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Wrench className="h-5 w-5 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold mb-2">Preventive Action</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {prediction.failureRisk > 70 && (
                      <>
                        <li>• Stop current operation and replace tool immediately</li>
                        <li>• Inspect workpiece for defects from last few passes</li>
                        <li>• Check coolant flow and concentration</li>
                      </>
                    )}
                    {prediction.failureRisk > 40 && prediction.failureRisk <= 70 && (
                      <>
                        <li>• Finish current job, then replace tool</li>
                        <li>• Reduce cutting speed by 15-20%</li>
                        <li>• Monitor surface finish closely</li>
                      </>
                    )}
                    {prediction.failureRisk <= 40 && (
                      <>
                        <li>• Continue normal operation</li>
                        <li>• Re-check after next 2 hours of use</li>
                        <li>• Keep replacement tool ready</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
