
export class AudioProcessor {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;
  private mediaStream: MediaStream | null = null;
  private dataArray: Uint8Array | null = null;
  private frequencyData: Uint8Array | null = null;
  private sampleRate: number = 0;

  async initialize(): Promise<void> {
    try {
      // Request microphone access
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 48000
        } 
      });

      // Create audio context
      this.audioContext = new AudioContext({ sampleRate: 48000 });
      this.sampleRate = this.audioContext.sampleRate;

      // Create analyser node with high resolution
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 8192; // Higher resolution for better frequency analysis
      this.analyser.smoothingTimeConstant = 0.3;

      // Connect microphone to analyser
      this.microphone = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.microphone.connect(this.analyser);

      // Initialize data arrays
      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);
      this.frequencyData = new Uint8Array(bufferLength);
      
    } catch (error) {
      console.error('Error initializing audio:', error);
      throw error;
    }
  }

  getFrequencyData(): Uint8Array | null {
    if (!this.analyser || !this.frequencyData) return null;
    this.analyser.getByteFrequencyData(this.frequencyData);
    return this.frequencyData;
  }

  getTimeDomainData(): Uint8Array | null {
    if (!this.analyser || !this.dataArray) return null;
    this.analyser.getByteTimeDomainData(this.dataArray);
    return this.dataArray;
  }

  getSampleRate(): number {
    return this.sampleRate;
  }

  getFFTSize(): number {
    return this.analyser?.fftSize || 0;
  }

  // Enhanced analysis methods
  getDominantFrequency(): number {
    if (!this.frequencyData) return 0;
    let maxMagnitude = 0;
    let maxIndex = 0;
    for (let i = 0; i < this.frequencyData.length; i++) {
      if (this.frequencyData[i] > maxMagnitude) {
        maxMagnitude = this.frequencyData[i];
        maxIndex = i;
      }
    }
    return (maxIndex / this.frequencyData.length) * (this.sampleRate / 2);
  }

  getFrequencyMagnitude(frequency: number): number {
    if (!this.frequencyData) return 0;
    const index = Math.floor((frequency / (this.sampleRate / 2)) * this.frequencyData.length);
    return this.frequencyData[index] || 0;
  }

  async stop(): Promise<void> {
    if (this.microphone) {
      this.microphone.disconnect();
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
    }
    if (this.audioContext) {
      await this.audioContext.close();
    }
    this.audioContext = null;
    this.analyser = null;
    this.microphone = null;
    this.mediaStream = null;
  }
}
