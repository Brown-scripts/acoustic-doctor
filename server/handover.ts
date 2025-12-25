
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface HandoverEntity {
  machineStatus: Array<{ machineId: string; status: string; details: string }>;
  parameterChanges: Array<{ machineId: string; parameter: string; value: string; reason: string }>;
  inventoryAlerts: Array<{ item: string; status: string; urgency: string }>;
  unfinishedTasks: Array<{ task: string; progress: string; priority: string }>;
  acousticFlags: Array<{ machineId: string; concern: string; requiresScan: boolean }>;
}

export interface HandoverReport {
  completed: string[];
  ongoing: string[];
  risks: string[];
  socraticQuestions: Array<{ question: string; context: string }>;
  entities: HandoverEntity;
  technicalTranslation: string;
}

export async function processShiftHandover(
  voiceTranscript: string,
  machineContext?: string
): Promise<HandoverReport> {
  const systemPrompt = `You are an Industrial Communication Liaison specializing in manufacturing shift handovers.

Your task is to convert informal machinist shift notes into structured professional reports.

**Entity Extraction Rules:**
1. Machine Status: Identify machine IDs (VF2, Lathe 1, etc.) and their operational state
2. Parameter Changes: Extract any adjustments (feed rate, offsets, speeds)
3. Inventory Alerts: Note material/tool shortages or quality issues
4. Unfinished Tasks: List pending work with progress estimates
5. Acoustic Flags: Identify any mentions of unusual sounds that need Acoustic Doctor analysis

**Technical Translation:**
- "acting up" → "observing erratic harmonics/vibration"
- "chattering" → "tool chatter detected, possible inadequate clamping"
- "squealing" → "high-pitch acoustic emission, possible lubrication deficiency"
- "thumping" → "low-frequency periodic impact, possible imbalance"

**Socratic Bridge:**
Generate clarifying questions when details are vague:
- If offset mentioned without value: "By how much did you adjust it?"
- If sound described: "Does it occur continuously or intermittently?"
- If feed rate changed: "What was the original rate and what did you change it to?"

**Output Format (JSON):**
{
  "completed": ["List of finished tasks"],
  "ongoing": ["Handover items with status"],
  "risks": ["Maintenance concerns or Acoustic Doctor notes"],
  "socraticQuestions": [{"question": "...", "context": "..."}],
  "entities": {
    "machineStatus": [{"machineId": "...", "status": "...", "details": "..."}],
    "parameterChanges": [{"machineId": "...", "parameter": "...", "value": "...", "reason": "..."}],
    "inventoryAlerts": [{"item": "...", "status": "...", "urgency": "..."}],
    "unfinishedTasks": [{"task": "...", "progress": "...", "priority": "..."}],
    "acousticFlags": [{"machineId": "...", "concern": "...", "requiresScan": true/false}]
  },
  "technicalTranslation": "Professionally worded summary"
}`;

  const message = await anthropic.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: `Process this shift handover voice memo:\n\n"${voiceTranscript}"\n\n${machineContext ? `Machine context: ${machineContext}` : ''}`,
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
      completed: [],
      ongoing: ["Unable to parse handover"],
      risks: [],
      socraticQuestions: [],
      entities: {
        machineStatus: [],
        parameterChanges: [],
        inventoryAlerts: [],
        unfinishedTasks: [],
        acousticFlags: [],
      },
      technicalTranslation: voiceTranscript,
    };
  }

  return JSON.parse(jsonMatch[0]);
}
