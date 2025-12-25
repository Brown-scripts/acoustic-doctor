
import { storage } from "./storage";

interface SuccessCase {
  id: string;
  timestamp: number;
  machineType: string;
  machineName: string;
  faultType: string;
  spectrogramSignature: string; // Base64 thumbnail
  peakFrequencies: Array<{ frequency: number; magnitude: number }>;
  userConfirmation: string; // "Correct" | "Partially Correct" | "Incorrect"
  resolution: string; // What actually fixed it
}

class KnowledgeBase {
  private cases: SuccessCase[] = [];

  async addSuccessCase(
    machineType: string,
    machineName: string,
    faultType: string,
    spectrogramSignature: string,
    peakFrequencies: Array<{ frequency: number; magnitude: number }>,
    userConfirmation: string,
    resolution: string
  ): Promise<SuccessCase> {
    const successCase: SuccessCase = {
      id: `kb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      machineType,
      machineName,
      faultType,
      spectrogramSignature,
      peakFrequencies,
      userConfirmation,
      resolution,
    };

    this.cases.push(successCase);
    return successCase;
  }

  findSimilarCases(
    peakFrequencies: Array<{ frequency: number; magnitude: number }>,
    machineType?: string
  ): SuccessCase[] {
    // Simple frequency matching - find cases with similar peak patterns
    return this.cases
      .filter((c) => !machineType || c.machineType === machineType)
      .map((c) => {
        // Calculate similarity score based on frequency proximity
        let score = 0;
        peakFrequencies.forEach((peak) => {
          c.peakFrequencies.forEach((cPeak) => {
            const freqDiff = Math.abs(peak.frequency - cPeak.frequency);
            if (freqDiff < 50) {
              // Within 50Hz tolerance
              score += 1 / (1 + freqDiff);
            }
          });
        });
        return { case: c, score };
      })
      .filter((result) => result.score > 0.5)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((result) => result.case);
  }

  getCasesByFaultType(faultType: string): SuccessCase[] {
    return this.cases.filter((c) => c.faultType === faultType);
  }

  getConfirmedCases(): SuccessCase[] {
    return this.cases.filter((c) => c.userConfirmation === "Correct");
  }
}

export const knowledgeBase = new KnowledgeBase();
