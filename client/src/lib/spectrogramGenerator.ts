
export interface SpectrogramData {
  imageData: ImageData;
  frequencyBins: number[];
  timeSlices: number;
  maxFrequency: number;
  peakFrequencies: Array<{ frequency: number; magnitude: number }>;
}

export class SpectrogramGenerator {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 800;
  private height: number = 400;
  private spectrogramData: number[][] = [];
  private maxSlices: number = 200;

  constructor(width: number = 800, height: number = 400) {
    this.width = width;
    this.height = height;
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d')!;
  }

  addFrequencyData(frequencyData: Uint8Array, sampleRate: number): void {
    // Convert to array and store
    const data = Array.from(frequencyData);
    this.spectrogramData.push(data);

    // Keep only the most recent slices
    if (this.spectrogramData.length > this.maxSlices) {
      this.spectrogramData.shift();
    }
  }

  generate(sampleRate: number): SpectrogramData {
    // Clear canvas
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.width, this.height);

    if (this.spectrogramData.length === 0) {
      return this.getEmptyData(sampleRate);
    }

    const numSlices = this.spectrogramData.length;
    const sliceWidth = this.width / numSlices;
    const freqBinCount = this.spectrogramData[0].length;
    const binHeight = this.height / freqBinCount;

    // Draw spectrogram
    for (let i = 0; i < numSlices; i++) {
      const slice = this.spectrogramData[i];
      for (let j = 0; j < freqBinCount; j++) {
        // Invert Y axis (low frequencies at bottom)
        const y = this.height - (j * binHeight);
        const magnitude = slice[j];
        
        // Color mapping: blue -> cyan -> yellow -> red
        const color = this.magnitudeToColor(magnitude);
        this.ctx.fillStyle = color;
        this.ctx.fillRect(i * sliceWidth, y, sliceWidth + 1, binHeight + 1);
      }
    }

    // Analyze for peak frequencies
    const peakFrequencies = this.findPeakFrequencies(sampleRate);

    const imageData = this.ctx.getImageData(0, 0, this.width, this.height);
    const maxFrequency = sampleRate / 2;
    const frequencyBins = Array.from({ length: freqBinCount }, (_, i) => 
      (i / freqBinCount) * maxFrequency
    );

    return {
      imageData,
      frequencyBins,
      timeSlices: numSlices,
      maxFrequency,
      peakFrequencies
    };
  }

  private magnitudeToColor(magnitude: number): string {
    // Normalize to 0-1
    const normalized = magnitude / 255;
    
    if (normalized < 0.25) {
      // Black to blue
      const b = Math.floor(normalized * 4 * 255);
      return `rgb(0, 0, ${b})`;
    } else if (normalized < 0.5) {
      // Blue to cyan
      const g = Math.floor((normalized - 0.25) * 4 * 255);
      return `rgb(0, ${g}, 255)`;
    } else if (normalized < 0.75) {
      // Cyan to yellow
      const r = Math.floor((normalized - 0.5) * 4 * 255);
      const b = 255 - r;
      return `rgb(${r}, 255, ${b})`;
    } else {
      // Yellow to red
      const g = 255 - Math.floor((normalized - 0.75) * 4 * 255);
      return `rgb(255, ${g}, 0)`;
    }
  }

  private findPeakFrequencies(sampleRate: number): Array<{ frequency: number; magnitude: number }> {
    if (this.spectrogramData.length === 0) return [];

    // Average across time slices
    const avgSpectrum = new Array(this.spectrogramData[0].length).fill(0);
    for (const slice of this.spectrogramData) {
      for (let i = 0; i < slice.length; i++) {
        avgSpectrum[i] += slice[i];
      }
    }
    avgSpectrum.forEach((_, i) => avgSpectrum[i] /= this.spectrogramData.length);

    // Find peaks
    const peaks: Array<{ frequency: number; magnitude: number }> = [];
    const threshold = 100; // Minimum magnitude threshold

    for (let i = 2; i < avgSpectrum.length - 2; i++) {
      if (avgSpectrum[i] > threshold &&
          avgSpectrum[i] > avgSpectrum[i - 1] &&
          avgSpectrum[i] > avgSpectrum[i + 1] &&
          avgSpectrum[i] > avgSpectrum[i - 2] &&
          avgSpectrum[i] > avgSpectrum[i + 2]) {
        const frequency = (i / avgSpectrum.length) * (sampleRate / 2);
        peaks.push({ frequency, magnitude: avgSpectrum[i] });
      }
    }

    // Sort by magnitude and return top 5
    return peaks
      .sort((a, b) => b.magnitude - a.magnitude)
      .slice(0, 5);
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  reset(): void {
    this.spectrogramData = [];
  }

  private getEmptyData(sampleRate: number): SpectrogramData {
    return {
      imageData: this.ctx.createImageData(this.width, this.height),
      frequencyBins: [],
      timeSlices: 0,
      maxFrequency: sampleRate / 2,
      peakFrequencies: []
    };
  }
}
