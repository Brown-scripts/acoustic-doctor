
export interface DiagnosticResult {
  healthScore: number;
  status: 'healthy' | 'warning' | 'critical';
  primaryIssue: string;
  findings: Finding[];
  recommendations: string[];
}

export interface Finding {
  type: 'grinding' | 'knocking' | 'cavitation' | 'imbalance' | 'misalignment' | 'bearing_fault' | 'normal';
  frequency: number;
  magnitude: number;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export interface MachinePreset {
  id: string;
  name: string;
  type: 'cnc_lathe' | 'hydraulic_pump' | 'conveyor_motor' | 'hvac' | 'fan' | 'compressor' | 'generic';
  baseFrequency: number;
  healthyRange: { min: number; max: number };
  criticalFrequencies: { frequency: number; issue: string }[];
}

export const MACHINE_PRESETS: MachinePreset[] = [
  {
    id: 'cnc_lathe',
    name: 'CNC Lathe',
    type: 'cnc_lathe',
    baseFrequency: 60,
    healthyRange: { min: 50, max: 70 },
    criticalFrequencies: [
      { frequency: 120, issue: 'Tool bit dulling' },
      { frequency: 1000, issue: 'Bearing wear' },
      { frequency: 500, issue: 'Spindle imbalance' }
    ]
  },
  {
    id: 'hydraulic_pump',
    name: 'Hydraulic Pump',
    type: 'hydraulic_pump',
    baseFrequency: 50,
    healthyRange: { min: 40, max: 60 },
    criticalFrequencies: [
      { frequency: 200, issue: 'Cavitation' },
      { frequency: 800, issue: 'Valve chatter' },
      { frequency: 1500, issue: 'Bearing failure' }
    ]
  },
  {
    id: 'conveyor_motor',
    name: 'Conveyor Motor',
    type: 'conveyor_motor',
    baseFrequency: 60,
    healthyRange: { min: 55, max: 65 },
    criticalFrequencies: [
      { frequency: 120, issue: 'Belt slippage' },
      { frequency: 1200, issue: 'Bearing defect' },
      { frequency: 300, issue: 'Misalignment' }
    ]
  },
  {
    id: 'hvac_unit',
    name: 'HVAC Unit',
    type: 'hvac',
    baseFrequency: 60,
    healthyRange: { min: 50, max: 70 },
    criticalFrequencies: [
      { frequency: 120, issue: 'Fan imbalance' },
      { frequency: 500, issue: 'Compressor issue' },
      { frequency: 1000, issue: 'Motor bearing wear' }
    ]
  }
];

export class DiagnosticEngine {
  analyze(
    peakFrequencies: Array<{ frequency: number; magnitude: number }>,
    preset?: MachinePreset
  ): DiagnosticResult {
    const findings: Finding[] = [];
    let healthScore = 100;

    // Analyze each peak
    for (const peak of peakFrequencies) {
      const finding = this.analyzePeak(peak, preset);
      findings.push(finding);
      
      // Reduce health score based on severity
      if (finding.severity === 'high') healthScore -= 20;
      else if (finding.severity === 'medium') healthScore -= 10;
      else if (finding.severity === 'low') healthScore -= 5;
    }

    healthScore = Math.max(0, healthScore);

    const status = healthScore > 80 ? 'healthy' : healthScore > 60 ? 'warning' : 'critical';
    const primaryIssue = findings.length > 0 
      ? findings[0].description 
      : 'No significant anomalies detected';

    const recommendations = this.generateRecommendations(findings, preset);

    return {
      healthScore,
      status,
      primaryIssue,
      findings,
      recommendations
    };
  }

  private analyzePeak(
    peak: { frequency: number; magnitude: number },
    preset?: MachinePreset
  ): Finding {
    const { frequency, magnitude } = peak;

    // Check against preset critical frequencies
    if (preset) {
      for (const critical of preset.criticalFrequencies) {
        if (Math.abs(frequency - critical.frequency) < 50) {
          return {
            type: 'bearing_fault',
            frequency,
            magnitude,
            severity: magnitude > 200 ? 'high' : magnitude > 150 ? 'medium' : 'low',
            description: `${critical.issue} detected at ${frequency.toFixed(0)}Hz`
          };
        }
      }
    }

    // General pattern matching
    if (frequency > 2000 && magnitude > 180) {
      return {
        type: 'grinding',
        frequency,
        magnitude,
        severity: 'high',
        description: `High-pitched grinding (${frequency.toFixed(0)}Hz) - possible lack of lubrication`
      };
    }

    if (frequency < 200 && magnitude > 160) {
      return {
        type: 'knocking',
        frequency,
        magnitude,
        severity: 'medium',
        description: `Low-frequency knocking (${frequency.toFixed(0)}Hz) - possible impact/looseness`
      };
    }

    if (frequency > 500 && frequency < 2000 && magnitude > 170) {
      return {
        type: 'bearing_fault',
        frequency,
        magnitude,
        severity: 'medium',
        description: `Bearing signature at ${frequency.toFixed(0)}Hz - early stage wear`
      };
    }

    if (frequency > 50 && frequency < 70 && magnitude > 140) {
      return {
        type: 'normal',
        frequency,
        magnitude,
        severity: 'low',
        description: `Line frequency detected (${frequency.toFixed(0)}Hz) - normal operation`
      };
    }

    return {
      type: 'normal',
      frequency,
      magnitude,
      severity: 'low',
      description: `Peak at ${frequency.toFixed(0)}Hz - within normal range`
    };
  }

  private generateRecommendations(findings: Finding[], preset?: MachinePreset): string[] {
    const recommendations: string[] = [];

    const highSeverity = findings.filter(f => f.severity === 'high');
    const mediumSeverity = findings.filter(f => f.severity === 'medium');

    if (highSeverity.length > 0) {
      recommendations.push('⚠️ CRITICAL: Immediate inspection required');
      highSeverity.forEach(f => {
        if (f.type === 'grinding') {
          recommendations.push('• Check lubrication levels and apply fresh grease/oil');
          recommendations.push('• Inspect for worn or dull cutting tools');
        }
        if (f.type === 'bearing_fault') {
          recommendations.push('• Schedule bearing replacement within 48 hours');
          recommendations.push('• Reduce operating speed by 20% to prevent further damage');
        }
      });
    }

    if (mediumSeverity.length > 0) {
      recommendations.push('⚡ WARNING: Maintenance needed soon');
      mediumSeverity.forEach(f => {
        if (f.type === 'knocking') {
          recommendations.push('• Check for loose mounting bolts or fasteners');
          recommendations.push('• Verify shaft alignment');
        }
        if (f.type === 'imbalance') {
          recommendations.push('• Balance rotating components');
          recommendations.push('• Check for debris buildup');
        }
      });
    }

    if (recommendations.length === 0) {
      recommendations.push('✓ No immediate action required');
      recommendations.push('• Continue regular monitoring schedule');
      recommendations.push('• Next inspection in 30 days');
    }

    return recommendations;
  }
}
