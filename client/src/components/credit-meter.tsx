
import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Zap, AlertTriangle } from "lucide-react";

export function CreditMeter({ projectId }: { projectId: string }) {
  const [credits, setCredits] = useState({ used: 0, limit: 100 });

  useEffect(() => {
    fetch(`/api/credits/${projectId}`)
      .then(res => res.json())
      .then(data => setCredits(data));
  }, [projectId]);

  const percentage = (credits.used / credits.limit) * 100;
  const remaining = credits.limit - credits.used;

  return (
    <div className="glass-panel p-4 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-tech">Credits</span>
        </div>
        <Badge variant={remaining < 20 ? "destructive" : "secondary"}>
          {remaining} / {credits.limit}
        </Badge>
      </div>
      <Progress value={percentage} className="h-2" />
      {remaining < 20 && (
        <div className="flex items-center gap-2 text-xs text-yellow-500">
          <AlertTriangle className="h-3 w-3" />
          Low credits! Resets next month.
        </div>
      )}
    </div>
  );
}
