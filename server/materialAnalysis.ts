
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface MaterialAnalysis {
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

export async function analyzeMaterial(imageBase64: string): Promise<MaterialAnalysis> {
  const systemPrompt = `You are an expert Metallurgist and CNC Machinist specializing in alloy identification and machining parameters.

Your task is to analyze a photograph of a metal sample and identify:
1. The alloy type (e.g., 6061 Aluminum, 304 Stainless Steel, 1018 Carbon Steel, Titanium 6Al-4V, Brass C36000)
2. Visual characteristics that helped identify it (color, grain structure, oxidation, surface finish)
3. Recommended cutting speeds and feed rates for CNC machining
4. Tool recommendations (carbide, HSS, coatings)
5. Any warnings (work hardening, chip evacuation issues, coolant requirements)

**Analysis Guidelines:**
- Aluminum alloys: Bright, silvery-white, often with visible grain structure
- Stainless Steel: Darker gray, smooth surface, resistant to oxidation
- Carbon Steel: Gray to dark gray, may show rust or mill scale
- Brass: Yellow-gold color, may have greenish patina
- Titanium: Dark gray, distinctive matte finish

**Machining Parameters (General Guidelines):**
- Aluminum: High speeds (400-800 SFM), moderate feeds
- Stainless Steel: Lower speeds (60-150 SFM), heavy feeds, sharp tools
- Carbon Steel: Moderate speeds (100-300 SFM), moderate feeds
- Brass: High speeds (300-600 SFM), high feeds
- Titanium: Very low speeds (40-80 SFM), slow feeds, constant coolant

Respond in JSON format with: alloyType, confidence (0-1), characteristics (array), cuttingSpeeds, feedRates, toolRecommendations (array), warnings (array)`;

  const message = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: imageBase64,
            },
          },
          {
            type: "text",
            text: "Analyze this metal sample and provide machining recommendations.",
          },
        ],
      },
    ],
    system: systemPrompt,
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type");
  }

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return {
      alloyType: "Unknown Material",
      confidence: 0.5,
      characteristics: ["Unable to identify from image"],
      cuttingSpeeds: { roughing: "N/A", finishing: "N/A" },
      feedRates: { roughing: "N/A", finishing: "N/A" },
      toolRecommendations: ["Consult material datasheet"],
      warnings: ["Material could not be identified reliably"]
    };
  }

  return JSON.parse(jsonMatch[0]);
}
