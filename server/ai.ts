
import Anthropic from "@anthropic-ai/sdk";
import { knowledgeBase } from "./knowledgeBase";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface DiagnosticResult {
  healthScore: number;
  status: "healthy" | "warning" | "critical";
  primaryIssue: string;
  visualAnomalies: string[];
  recommendations: string[];
  socraticQuestions: Array<{
    question: string;
    options: string[];
    context: string;
  }>;
}

export async function analyzeSpectrogram(
  spectrogramImageBase64: string,
  peakFrequencies: Array<{ frequency: number; magnitude: number }>,
  machineType?: string,
  handoverContext?: string
): Promise<DiagnosticResult> {
  // Check knowledge base for similar cases
  const similarCases = knowledgeBase.findSimilarCases(peakFrequencies, machineType);
  const kbContext = similarCases.length > 0
    ? `\n\nPrevious Similar Cases:\n${similarCases.map(c => 
        `- ${c.faultType} on ${c.machineType}: ${c.resolution} (Confirmed: ${c.userConfirmation})`
      ).join('\n')}`
    : '';

  const handoverContextText = handoverContext 
    ? `\n\nShift Handover Context:\n${handoverContext}\nThis scan was triggered based on verbal shift notes mentioning acoustic concerns.`
    : '';

  const systemPrompt = `You are an expert Mechanical Forensic Engineer specializing in Acoustic Emission (AE) analysis.${kbContext}${handoverContextText}

Step 1: Frequency Identification
- Identify the 'Base Frequency' (healthy motor hum)
- Scan for anomalies: Grinding (high-pitched friction), Knocking (low-frequency impacts), Cavitation (hissing/bubbling)

Step 2: Failure Mapping
Match sounds to mechanical issues:
- High-pitched screeching: Lack of lubrication or dull tool bit
- Uneven thumping: Unbalanced spindle or misaligned shaft
- Chatter (erratic vibration): Workpiece not clamped securely
- 500-1500Hz peaks: Possible bearing signature
- 50-70Hz: Line frequency interference

Step 3: Socratic Diagnosis
- Provide a Health Score (1-100)
- Identify visual anomalies in the spectrogram
- Generate 2-3 diagnostic questions to narrow down the issue
- Suggest lean fixes

Respond in JSON format with: healthScore, status, primaryIssue, visualAnomalies, recommendations, socraticQuestions`;

  const peaksDescription = peakFrequencies
    .slice(0, 5)
    .map((p) => `${p.frequency.toFixed(0)}Hz (magnitude: ${p.magnitude})`)
    .join(", ");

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
              media_type: "image/png",
              data: spectrogramImageBase64,
            },
          },
          {
            type: "text",
            text: `Analyze this spectrogram image. Detected peak frequencies: ${peaksDescription}. Provide a comprehensive diagnostic analysis.`,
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

  // Parse JSON response
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    // Fallback if AI doesn't return JSON
    return {
      healthScore: 75,
      status: "warning",
      primaryIssue: "Analysis in progress",
      visualAnomalies: ["Insufficient data"],
      recommendations: ["Continue monitoring"],
      socraticQuestions: [],
    };
  }

  const result = JSON.parse(jsonMatch[0]);
  return result;
}

export async function refineDiagnosisWithAnswers(
  spectrogramImageBase64: string,
  peakFrequencies: Array<{ frequency: number; magnitude: number }>,
  questionsAndAnswers: Array<{ question: string; answer: string }>
): Promise<{
  finalDiagnosis: string;
  prescriptions: string[];
  faultType: string;
}> {
  const qa = questionsAndAnswers
    .map((q) => `Q: ${q.question}\nA: ${q.answer}`)
    .join("\n\n");

  const message = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Based on the spectrogram analysis and these user responses:

${qa}

Provide a final diagnosis with:
1. Fault type (e.g., "Stage 2 Bearing Fault", "Tool Wear", "Misalignment")
2. Specific prescriptions (3-5 actionable steps)
3. Urgency level

Respond in JSON format with: finalDiagnosis, prescriptions (array), faultType`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type");
  }

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return {
      finalDiagnosis: "Unable to determine specific fault",
      prescriptions: ["Schedule professional inspection"],
      faultType: "Unknown",
    };
  }

  return JSON.parse(jsonMatch[0]);
}
