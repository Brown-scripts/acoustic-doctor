
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Download, Wand2, Instagram, Video } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export default function Studio() {
  const [content, setContent] = useState("");
  const [generating, setGenerating] = useState(false);
  const [carousel, setCarousel] = useState<string[]>([]);

  const generateCarousel = async () => {
    setGenerating(true);
    
    // Simulate AI carousel generation
    setTimeout(() => {
      setCarousel([
        "Slide 1: Problem - 40% of CNC downtime is preventable",
        "Slide 2: Solution - Acoustic Doctor detects issues early",
        "Slide 3: How It Works - Record → Analyze → Diagnose",
        "Slide 4: Results - 70% reduction in unplanned maintenance",
        "Slide 5: CTA - Try it free today",
      ]);
      setGenerating(false);
    }, 2000);
  };

  return (
    <div className="container max-w-6xl py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-cyan-400 font-tech">Social Studio</h1>
        <p className="text-muted-foreground">
          Transform your diagnostic insights into viral marketing content
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Panel */}
        <Card className="p-6 space-y-4 glass-panel">
          <div className="space-y-2">
            <label className="text-sm font-medium">Source Content</label>
            <Textarea
              placeholder="Paste blog post, case study, or diagnostic result..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={generateCarousel}
              disabled={!content || generating}
              className="flex-1"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              {generating ? "Generating..." : "Generate Carousel"}
            </Button>
            <Button variant="outline" disabled={carousel.length === 0}>
              <Video className="mr-2 h-4 w-4" />
              Reel Script
            </Button>
          </div>
        </Card>

        {/* Output Panel */}
        <Card className="p-6 space-y-4 glass-panel">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Instagram Carousel</h3>
            <Badge variant="secondary">
              <Instagram className="mr-1 h-3 w-3" />
              1080x1350
            </Badge>
          </div>

          {carousel.length > 0 ? (
            <div className="space-y-3">
              {carousel.map((slide, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-lg border border-cyan-500/20"
                >
                  <div className="text-xs text-muted-foreground mb-1">
                    Slide {idx + 1} of {carousel.length}
                  </div>
                  <div className="text-sm">{slide}</div>
                </div>
              ))}

              <Button className="w-full" variant="default">
                <Download className="mr-2 h-4 w-4" />
                Export as PNG Sequence
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted-foreground/20 rounded-lg">
              <p className="text-muted-foreground text-sm">
                Generated carousel will appear here
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Templates */}
      <Card className="p-6 glass-panel">
        <h3 className="font-semibold mb-4">Quick Templates</h3>
        <div className="grid md:grid-cols-3 gap-3">
          <Button
            variant="outline"
            onClick={() => setContent("Case Study: VF2 bearing fault detected 3 weeks early, saving $12,000 in downtime")}
          >
            Success Story
          </Button>
          <Button
            variant="outline"
            onClick={() => setContent("How-To: Detect spindle bearing wear using acoustic signatures")}
          >
            How-To Guide
          </Button>
          <Button
            variant="outline"
            onClick={() => setContent("FAQ: Why does my CNC sound different after tool changes?")}
          >
            FAQ Post
          </Button>
        </div>
      </Card>
    </div>
  );
}
