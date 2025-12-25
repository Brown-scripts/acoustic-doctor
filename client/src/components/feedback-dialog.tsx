
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FeedbackDialogProps {
  diagnosisId: string;
  faultType: string;
  onSubmit?: () => void;
}

export function FeedbackDialog({ diagnosisId, faultType, onSubmit }: FeedbackDialogProps) {
  const [open, setOpen] = useState(false);
  const [accuracy, setAccuracy] = useState<string>("correct");
  const [resolution, setResolution] = useState("");
  const { toast } = useToast();

  const handleSubmit = async () => {
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosisId,
          faultType,
          accuracy,
          resolution,
          timestamp: Date.now(),
        }),
      });

      toast({
        title: "Thank you!",
        description: "Your feedback helps improve our AI diagnostics.",
      });

      setOpen(false);
      onSubmit?.();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit feedback",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full font-tech">
          <ThumbsUp className="h-4 w-4 mr-2" />
          Provide Feedback
        </Button>
      </DialogTrigger>
      <DialogContent className="glass-panel">
        <DialogHeader>
          <DialogTitle className="font-tech">How accurate was the diagnosis?</DialogTitle>
          <DialogDescription>
            Your feedback helps train our AI for better future diagnoses
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <RadioGroup value={accuracy} onValueChange={setAccuracy}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="correct" id="correct" />
              <Label htmlFor="correct">Correct - The diagnosis was spot on</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="partially" id="partially" />
              <Label htmlFor="partially">Partially Correct - Close but not exact</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="incorrect" id="incorrect" />
              <Label htmlFor="incorrect">Incorrect - The diagnosis was wrong</Label>
            </div>
          </RadioGroup>

          <div className="space-y-2">
            <Label htmlFor="resolution">What actually fixed the issue?</Label>
            <Textarea
              id="resolution"
              placeholder="e.g., 'Replaced the bearing', 'Adjusted belt tension', 'Cleaned the filter'..."
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="min-h-24"
            />
          </div>

          <Button onClick={handleSubmit} className="w-full">
            Submit Feedback
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
