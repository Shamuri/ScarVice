/**
 * Procedural 1980s Web Audio Synthesizer, Effects Bus & Radio Engine
 * Zero external audio files — pure Web Audio synthesis with waveshaper guitar overdrive,
 * chorus synth pads, gated-reverb snares, and real-time underwater lowpass filtering.
 */

export interface RadioTrackInfo {
  id: string;
  title: string;
  artist: string;
  year: number;
  bpm: number;
  chords: number[][];
  bassRoots: number[];
  leadHook: number[];
}

export interface RadioStationInfo {
  id: number;
  name: string;
  genre: string;
  shortLabel: string;
  tracks: RadioTrackInfo[];
}

export const RADIO_STATIONS: RadioStationInfo[] = [
  { id: 0, name: 'Radio Off', genre: 'Ambient City', shortLabel: 'OFF', tracks: [] },
  {
    id: 1,
    name: 'Flash FM 86',
    genre: '80s Pop & FM Hooks',
    shortLabel: 'FLASH FM',
    tracks: [
      {
        id: 'flash_neon_sunset',
        title: 'Push It to the Limit (86 Mix)',
        artist: 'Biscayne Boulevard',
        year: 1984,
        bpm: 128,
        chords: [[349.23, 440, 523.25], [293.66, 349.23, 440], [233.08, 293.66, 349.23], [261.63, 329.63, 392]],
        bassRoots: [174.61, 146.83, 116.54, 130.81],
        leadHook: [698.46, 0, 880, 0, 1046.5, 0, 880, 783.99, 698.46, 0, 587.33, 0, 659.25, 0, 783.99, 523.25],
      },
      {
        id: 'flash_miami_skyline',
        title: 'Miami Neon Horizon',
        artist: 'The Gold Coast',
        year: 1985,
        bpm: 122,
        chords: [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]],
        bassRoots: [130.81, 110, 87.31, 98],
        leadHook: [523.25, 659.25, 783.99, 0, 659.25, 587.33, 523.25, 440, 349.23, 440, 523.25, 0, 392, 493.88, 587.33, 659.25],
      },
      {
        id: 'flash_flamingo_night',
        title: 'Flamingo Avenue Hearts',
        artist: 'Stacey & The Synths',
        year: 1986,
        bpm: 132,
        chords: [[293.66, 369.99, 440], [246.94, 293.66, 369.99], [196, 246.94, 293.66], [220, 277.18, 329.63]],
        bassRoots: [146.83, 123.47, 98, 110],
        leadHook: [587.33, 739.99, 880, 0, 739.99, 659.25, 587.33, 0, 493.88, 587.33, 659.25, 783.99, 880, 0, 659.25, 587.33],
      },
    ],
  },
  {
    id: 2,
    name: 'Vice Wave 104.1',
    genre: '80s Synthwave & Chorus',
    shortLabel: 'VICE WAVE',
    tracks: [
      {
        id: 'vw_midnight_drive',
        title: 'Midnight Causeway Cruiser',
        artist: 'Nightfall 1986',
        year: 1986,
        bpm: 118,
        chords: [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]],
        bassRoots: [110, 87.31, 98, 82.41],
        leadHook: [220, 261.63, 329.63, 440, 329.63, 261.63, 220, 174.61, 174.61, 220, 261.63, 349.23, 261.63, 220, 196, 246.94],
      },
      {
        id: 'vw_star_island',
        title: 'Star Island Reflections',
        artist: 'Laser Palms',
        year: 1985,
        bpm: 112,
        chords: [[196, 233.08, 293.66], [155.56, 196, 233.08], [174.61, 207.65, 261.63], [146.83, 174.61, 220]],
        bassRoots: [98, 77.78, 87.31, 73.42],
        leadHook: [392, 466.16, 587.33, 392, 311.13, 392, 466.16, 311.13, 349.23, 415.3, 523.25, 349.23, 293.66, 349.23, 440, 293.66],
      },
      {
        id: 'vw_chrome_horizon',
        title: 'Chrome Turbos on I-95',
        artist: 'Cobra Unit',
        year: 1986,
        bpm: 126,
        chords: [[164.81, 196, 246.94], [130.81, 164.81, 196], [146.83, 174.61, 220], [123.47, 146.83, 196]],
        bassRoots: [82.41, 65.41, 73.42, 61.74],
        leadHook: [329.63, 392, 493.88, 659.25, 523.25, 392, 329.63, 261.63, 293.66, 349.23, 440, 587.33, 493.88, 392, 329.63, 246.94],
      },
    ],
  },
  {
    id: 3,
    name: 'V-Rock 86.5',
    genre: '80s Hard Rock & Overdrive',
    shortLabel: 'V-ROCK',
    tracks: [
      {
        id: 'vr_love_fist',
        title: 'Dangerous Bastard',
        artist: 'Love Fist',
        year: 1986,
        bpm: 138,
        chords: [[164.81, 246.94], [130.81, 196], [146.83, 220], [164.81, 246.94]],
        bassRoots: [82.41, 130.81, 146.83, 82.41],
        leadHook: [659.25, 0, 783.99, 659.25, 587.33, 0, 523.25, 587.33],
      },
      {
        id: 'vr_chrome_steel',
        title: 'Steel Over Biscayne',
        artist: 'Iron Viper',
        year: 1984,
        bpm: 142,
        chords: [[146.83, 220], [116.54, 174.61], [130.81, 196], [146.83, 220]],
        bassRoots: [73.42, 116.54, 130.81, 73.42],
        leadHook: [587.33, 698.46, 587.33, 523.25, 440, 523.25, 587.33, 0],
      },
      {
        id: 'vr_fort_rebel',
        title: "Thunder Run '86",
        artist: 'Biscayne Riot',
        year: 1985,
        bpm: 134,
        chords: [[110, 164.81], [98, 146.83], [87.31, 130.81], [98, 146.83]],
        bassRoots: [110, 98, 87.31, 98],
        leadHook: [880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99],
      },
    ],
  },
  {
    id: 4,
    name: 'Havana Heat 98.4',
    genre: 'Latin Montuno & Salsa',
    shortLabel: 'HAVANA',
    tracks: [
      {
        id: 'hh_malecon_montuno',
        title: 'Noche en el Malecón',
        artist: 'Orquesta Vedado',
        year: 1985,
        bpm: 124,
        chords: [[261.63, 329.63], [349.23, 440], [392, 493.88], [349.23, 440]],
        bassRoots: [130.81, 196, 174.61, 196],
        leadHook: [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23],
      },
      {
        id: 'hh_cohiba_rum',
        title: 'El Palacio Mambo',
        artist: 'Los Reyes del Son',
        year: 1986,
        bpm: 128,
        chords: [[293.66, 349.23], [233.08, 293.66], [261.63, 329.63], [220, 261.63]],
        bassRoots: [146.83, 116.54, 130.81, 110],
        leadHook: [587.33, 523.25, 440, 349.23, 440, 523.25, 587.33, 659.25],
      },
      {
        id: 'hh_calle_ocho',
        title: 'Calle Ocho Brass Fever',
        artist: 'Tropicana Sextet',
        year: 1984,
        bpm: 120,
        chords: [[220, 261.63], [293.66, 349.23], [329.63, 392], [293.66, 349.23]],
        bassRoots: [110, 146.83, 164.81, 146.83],
        leadHook: [440, 523.25, 659.25, 587.33, 523.25, 493.88, 440, 329.63],
      },
    ],
  },
  {
    id: 5,
    name: 'Emotion 98.3',
    genre: 'Midnight Soul & Power Ballads',
    shortLabel: 'EMOTION',
    tracks: [
      {
        id: 'em_neon_whispers',
        title: 'Velvet Rain on Biscayne',
        artist: 'Julian Vance',
        year: 1986,
        bpm: 96,
        chords: [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]],
        bassRoots: [130.81, 110, 87.31, 98],
        leadHook: [783.99, 0, 659.25, 523.25, 0, 440, 523.25, 0, 698.46, 0, 659.25, 587.33, 523.25, 0, 493.88, 392],
      },
      {
        id: 'em_havana_moon',
        title: 'Promises After Midnight',
        artist: 'Valeria & Strings',
        year: 1985,
        bpm: 92,
        chords: [[220, 261.63, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [164.81, 207.65, 246.94]],
        bassRoots: [110, 98, 87.31, 82.41],
        leadHook: [659.25, 0, 587.33, 523.25, 493.88, 0, 440, 392, 349.23, 0, 440, 523.25, 493.88, 0, 415.3, 329.63],
      },
    ],
  },
  { id: 6, name: 'Scanner 88.0 AM', genre: 'Police Dispatch', shortLabel: 'SCANNER', tracks: [] },
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private radioGain: GainNode | null = null;

  // Effects buses
  private rockDriveBus: WaveShaperNode | null = null;
  private rockCabFilter: BiquadFilterNode | null = null;
  private chorusBus: GainNode | null = null;
  private chorusDelay: DelayNode | null = null;
  private chorusLfo: OscillatorNode | null = null;

  // Pre-allocated shared noise buffers (zero per-step GC pressure)
  private whiteNoiseBuffer: AudioBuffer | null = null;
  private snareNoiseBuffer: AudioBuffer | null = null;
  private hatNoiseBuffer: AudioBuffer | null = null;

  private muted: boolean = false;
  private musicVolume: number = 0.48;
  private sfxVolume: number = 0.82;
  private underwaterMode: boolean = false;
  private currentRadioStation: number = 1;
  private radioPlaying: boolean = true;
  private radioInterval: number | null = null;
  private nextNoteTime: number = 0;

  // Continuous vehicles & sirens
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineRotorLfo: OscillatorNode | null = null;
  private engineRotorGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private lastSonarPingAt: number = 0;

  private sirenOsc: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenLfo: OscillatorNode | null = null;

  private step: number = 0;
  private trackIndices: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  private stepsOnTrack: number = 0;

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const samples = 1024;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  private buildNoiseBuffer(seconds: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const len = Math.max(128, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Pre-allocate reusable noise buffers once
      this.whiteNoiseBuffer = this.buildNoiseBuffer(1.0);
      this.snareNoiseBuffer = this.buildNoiseBuffer(0.2);
      this.hatNoiseBuffer = this.buildNoiseBuffer(0.06);

      // Master chain: masterFilter -> masterGain -> destination
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.setValueAtTime(this.underwaterMode ? 480 : 21000, this.ctx.currentTime);
      this.masterFilter.Q.setValueAtTime(this.underwaterMode ? 2.8 : 0.7, this.ctx.currentTime);
      this.masterFilter.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.masterFilter);

      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.setValueAtTime(this.radioPlaying ? this.musicVolume : 0, this.ctx.currentTime);
      this.radioGain.connect(this.masterFilter);

      // 80s Rock Overdrive + Cab Simulator Bus -> radioGain
      this.rockDriveBus = this.ctx.createWaveShaper();
      this.rockDriveBus.curve = this.makeDistortionCurve(36);
      this.rockDriveBus.oversample = '2x';

      this.rockCabFilter = this.ctx.createBiquadFilter();
      this.rockCabFilter.type = 'lowpass';
      this.rockCabFilter.frequency.setValueAtTime(2800, this.ctx.currentTime);
      this.rockCabFilter.Q.setValueAtTime(1.4, this.ctx.currentTime);

      this.rockDriveBus.connect(this.rockCabFilter);
      this.rockCabFilter.connect(this.radioGain);

      // 80s Stereo/Modulated Chorus Bus -> radioGain
      this.chorusBus = this.ctx.createGain();
      this.chorusBus.gain.setValueAtTime(0.9, this.ctx.currentTime);
      this.chorusDelay = this.ctx.createDelay(0.1);
      this.chorusDelay.delayTime.setValueAtTime(0.018, this.ctx.currentTime);
      this.chorusLfo = this.ctx.createOscillator();
      this.chorusLfo.type = 'sine';
      this.chorusLfo.frequency.setValueAtTime(1.3, this.ctx.currentTime);
      const lfoDepth = this.ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.0045, this.ctx.currentTime);
      this.chorusLfo.connect(lfoDepth);
      lfoDepth.connect(this.chorusDelay.delayTime);
      this.chorusLfo.start();

      this.chorusBus.connect(this.radioGain);
      this.chorusBus.connect(this.chorusDelay);
      this.chorusDelay.connect(this.radioGain);

      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.startRadioLoop();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public unlockAudio() {
    this.initCtx();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.radioGain && this.ctx) {
      this.radioGain.gain.setTargetAtTime(
        this.radioPlaying ? this.musicVolume : 0,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.04);
    }
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setUnderwaterMode(diving: boolean) {
    if (this.underwaterMode === diving) return;
    this.underwaterMode = diving;
    if (this.masterFilter && this.ctx) {
      this.masterFilter.frequency.setTargetAtTime(diving ? 460 : 21000, this.ctx.currentTime, 0.14);
      this.masterFilter.Q.setTargetAtTime(diving ? 3.2 : 0.7, this.ctx.currentTime, 0.14);
    }
  }

  public setRadioStation(station: number) {
    this.initCtx();
    this.playStaticNoise(0.16);
    const maxStation = RADIO_STATIONS.length - 1;
    const normalized = ((station % (maxStation + 1)) + (maxStation + 1)) % (maxStation + 1);
    this.currentRadioStation = normalized;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }
    if (normalized === 0) {
      this.radioPlaying = false;
      if (this.radioGain && this.ctx) {
        this.radioGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    } else {
      this.radioPlaying = true;
      if (this.radioGain && this.ctx) {
        this.radioGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.05);
      }
    }
  }

  public getRadioStation(): number {
    return this.currentRadioStation;
  }

  public isRadioPlaying(): boolean {
    return this.radioPlaying;
  }

  public getStationTracks(stationId = this.currentRadioStation): RadioTrackInfo[] {
    return RADIO_STATIONS.find((s) => s.id === stationId)?.tracks || [];
  }

  public getCurrentTrackInfo(): RadioTrackInfo | null {
    const tracks = this.getStationTracks(this.currentRadioStation);
    if (!tracks.length) return null;
    const idx = (this.trackIndices[this.currentRadioStation] || 0) % tracks.length;
    return tracks[idx];
  }

  public selectTrack(trackIndex: number) {
    this.initCtx();
    const tracks = this.getStationTracks(this.currentRadioStation);
    if (!tracks.length) return;
    this.trackIndices[this.currentRadioStation] = ((trackIndex % tracks.length) + tracks.length) % tracks.length;
    this.stepsOnTrack = 0;
    this.playStaticNoise(0.11);
  }

  public nextTrack() {
    this.selectTrack((this.trackIndices[this.currentRadioStation] || 0) + 1);
  }

  public prevTrack() {
    this.selectTrack((this.trackIndices[this.currentRadioStation] || 0) - 1);
  }

  // --- SAMPLE-ACCURATE WEB AUDIO LOOKAHEAD SCHEDULER (ZERO FRAME-TIME JITTER) ---
  private startRadioLoop() {
    if (this.radioInterval) return;

    const scheduleAheadTime = 0.16; // Schedule 160ms ahead on AudioContext hardware clock
    const lookaheadMs = 25;

    this.radioInterval = window.setInterval(() => {
      if (!this.radioPlaying || this.muted || !this.ctx || this.ctx.state !== 'running') {
        if (this.ctx && this.ctx.state === 'running') {
          this.nextNoteTime = this.ctx.currentTime + 0.05;
        }
        return;
      }

      // Recover cleanly if tab was backgrounded
      if (this.nextNoteTime < this.ctx.currentTime - 0.15) {
        this.nextNoteTime = this.ctx.currentTime + 0.03;
      }

      const activeTrack = this.getCurrentTrackInfo();
      const bpm = activeTrack?.bpm || 128;
      const stepDuration = 60 / bpm / 4;

      let safety = 0;
      while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime && safety < 6) {
        this.renderRadioStep(this.step % 64, this.nextNoteTime, activeTrack);
        this.nextNoteTime += stepDuration;
        this.step++;
        this.stepsOnTrack++;
        if (activeTrack && this.stepsOnTrack >= 256) {
          this.stepsOnTrack = 0;
          const tracks = this.getStationTracks(this.currentRadioStation);
          if (tracks.length > 1) {
            this.trackIndices[this.currentRadioStation] =
              ((this.trackIndices[this.currentRadioStation] || 0) + 1) % tracks.length;
          }
        }
        safety++;
      }
    }, lookaheadMs);
  }

  private renderRadioStep(step: number, time: number, track: RadioTrackInfo | null) {
    if (!this.ctx || !this.radioGain) return;

    const bar = Math.floor(step / 16) % 4;
    if (this.currentRadioStation === 1 && track) {
      // FLASH FM 86 - Upbeat 80s Pop & FM Hooks
      if (step % 8 === 0) this.synthDrum(time, 115, 34, 0.13, 'sine', 0.62);
      if (step % 16 === 8) this.synthGatedSnare(time, 0.52);
      if (step % 2 === 0) this.synthHat(time, step % 4 === 2 ? 0.17 : 0.09);

      const bRoot = track.bassRoots[bar % track.bassRoots.length];
      if (step % 2 === 0) {
        this.synthBass(time, step % 8 === 4 ? bRoot * 2 : bRoot, 0.095, 'sawtooth', 0.24);
      }

      const hookFreq = track.leadHook[Math.floor(step / 2) % track.leadHook.length];
      if (step % 2 === 0 && hookFreq > 0) {
        this.synthFmBell(time, hookFreq, 0.16, 0.16);
      }
      if (step % 16 === 4) {
        this.synthChorusPad(time, track.chords[bar % track.chords.length], 0.48, 0.16);
      }
    } else if (this.currentRadioStation === 2 && track) {
      // VICE WAVE 104.1 - Dark 80s Synthwave w/ Chorus Pads & Rolling Arps
      if (step % 8 === 0) this.synthDrum(time, 95, 26, 0.18, 'sine', 0.72);
      if (step % 16 === 8) this.synthGatedSnare(time, 0.56);
      if (step % 4 === 2) this.synthHat(time, 0.12);

      this.synthBass(time, track.bassRoots[bar % track.bassRoots.length], 0.08, 'sawtooth', 0.22);
      if (step % 16 === 0) {
        this.synthChorusPad(time, track.chords[bar % track.chords.length], 1.45, 0.17);
      }
      const arpFreq = track.leadHook[step % track.leadHook.length];
      if (arpFreq > 0) {
        this.synthArp(time, arpFreq, 0.09, 'sawtooth', 0.13, true);
      }
    } else if (this.currentRadioStation === 3 && track) {
      // V-ROCK 86.5 - 80s Hard Rock / Waveshaper Guitar Power Chords & Gated Drums
      if (step % 8 === 0 || step % 16 === 10) this.synthDrum(time, 108, 30, 0.14, 'sine', 0.68);
      if (step % 16 === 8) this.synthGatedSnare(time, 0.62);
      if (step % 4 === 0) this.synthHat(time, 0.14);

      const root = track.bassRoots[bar % track.bassRoots.length];
      if (step % 2 === 0) {
        const isAccent = step % 16 === 0 || step % 16 === 6 || step % 16 === 12;
        this.synthRockGuitar(time, root * 2, isAccent ? 0.28 : 0.08, isAccent ? 0.28 : 0.15, isAccent);
        this.synthBass(time, root, 0.1, 'triangle', 0.3);
      }
      if (bar === 1 || bar === 3) {
        const leadNote = track.leadHook[Math.floor(step / 2) % track.leadHook.length];
        if (step % 2 === 0 && leadNote > 0) {
          this.synthRockGuitar(time, leadNote, 0.19, 0.14, false);
        }
      }
    } else if (this.currentRadioStation === 4 && track) {
      // HAVANA HEAT 98.4 - Latin Miami Montuno Groove
      if (step % 8 === 0 || step % 8 === 6) this.synthDrum(time, 120, 45, 0.1, 'sine', 0.55);
      if (step % 16 === 4 || step % 16 === 12) this.synthGatedSnare(time, 0.36);
      if (step % 4 === 1 || step % 4 === 3) {
        this.synthDrum(time, 320, 180, 0.06, 'triangle', 0.32);
      }
      const bNote = track.bassRoots[bar % track.bassRoots.length];
      if (step % 8 === 0 || step % 8 === 3 || step % 8 === 6) {
        this.synthBass(time, bNote, 0.18, 'triangle', 0.28);
      }
      if (step % 4 === 0) {
        const n1 = track.leadHook[step % track.leadHook.length];
        const n2 = track.leadHook[(step + 2) % track.leadHook.length];
        this.synthChorusPad(time, [n1, n2], 0.16, 0.18);
      }
    } else if (this.currentRadioStation === 5 && track) {
      // EMOTION 98.3 - Midnight Soul & 80s Power Ballads
      if (step % 16 === 0) this.synthDrum(time, 92, 28, 0.2, 'sine', 0.58);
      if (step % 16 === 8) this.synthGatedSnare(time, 0.44);
      if (step % 4 === 2) this.synthHat(time, 0.08);
      if (step % 16 === 0) {
        this.synthChorusPad(time, track.chords[bar % track.chords.length], 2.1, 0.2);
      }
      const bNote = track.bassRoots[bar % track.bassRoots.length];
      if (step % 8 === 0 || step % 16 === 12) {
        this.synthBass(time, bNote, 0.32, 'sine', 0.25);
      }
      const melody = track.leadHook[Math.floor(step / 2) % track.leadHook.length];
      if (step % 2 === 0 && melody > 0) {
        this.synthFmBell(time, melody, 0.28, 0.15);
      }
    } else if (this.currentRadioStation === 6) {
      // SCANNER 88.0 AM - Police Dispatch
      if (step % 16 === 0) {
        this.playRadioBleep(time);
      } else if (step % 32 === 12) {
        this.playRadioBleep(time, 1180);
      }
    }
  }

  // --- AUDIO SYNTHESIS PRIMITIVES ---
  private synthDrum(
    time: number,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainVal: number
  ) {
    if (!this.ctx || !this.radioGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, time);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, time + duration);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.radioGain);
    osc.start(time);
    osc.stop(time + duration);
  }

  private synthGatedSnare(time: number, gainVal: number) {
    if (!this.ctx || !this.radioGain || !this.snareNoiseBuffer) return;
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, time);
    osc.frequency.exponentialRampToValueAtTime(78, time + 0.11);
    oscGain.gain.setValueAtTime(gainVal * 0.45, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
    osc.connect(oscGain);
    oscGain.connect(this.radioGain);
    osc.start(time);
    osc.stop(time + 0.11);

    const dur = 0.18;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.snareNoiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1700, time);
    filter.Q.setValueAtTime(0.7, time);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(gainVal * 0.68, time);
    noiseGain.gain.setValueAtTime(gainVal * 0.52, time + 0.11);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.radioGain);
    noise.start(time, 0, dur);
  }

  private synthHat(time: number, gainVal: number) {
    if (!this.ctx || !this.radioGain || !this.hatNoiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.hatNoiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6400, time);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.radioGain);
    noise.start(time, 0, 0.048);
  }

  private synthBass(time: number, freq: number, duration: number, type: OscillatorType, gainVal: number) {
    if (!this.ctx || !this.radioGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, time);
    filter.frequency.exponentialRampToValueAtTime(190, time + duration);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.radioGain);
    osc.start(time);
    osc.stop(time + duration);
  }

  private synthArp(
    time: number,
    freq: number,
    duration: number,
    type: OscillatorType,
    gainVal: number,
    useChorus = false
  ) {
    if (!this.ctx || !this.radioGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(useChorus && this.chorusBus ? this.chorusBus : this.radioGain);
    osc.start(time);
    osc.stop(time + duration);
  }

  private synthChorusPad(time: number, freqs: number[], duration: number, gainVal: number) {
    if (!this.ctx || !this.radioGain) return;
    const target = this.chorusBus || this.radioGain;
    freqs.forEach((freq) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(gainVal / freqs.length, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(target);
      osc.start(time);
      osc.stop(time + duration);
    });
  }

  private synthFmBell(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.radioGain) return;
    const carrier = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, time);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, time);
    modGain.gain.setValueAtTime(freq * 1.4, time);
    modGain.gain.exponentialRampToValueAtTime(10, time + duration * 0.7);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(gain);
    gain.connect(this.chorusBus || this.radioGain);

    mod.start(time);
    carrier.start(time);
    mod.stop(time + duration);
    carrier.stop(time + duration);
  }

  private synthRockGuitar(time: number, rootFreq: number, duration: number, gainVal: number, powerChord: boolean) {
    if (!this.ctx || !this.radioGain) return;
    const target = this.rockDriveBus || this.radioGain;
    const freqs = powerChord ? [rootFreq, rootFreq * 1.498] : [rootFreq];
    freqs.forEach((f) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);
      gain.gain.setValueAtTime(gainVal / freqs.length, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      osc.connect(gain);
      gain.connect(target);
      osc.start(time);
      osc.stop(time + duration);
    });
  }

  private playRadioBleep(time: number, baseFreq = 860) {
    if (!this.ctx || !this.radioGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 340, time);
    gain.gain.setValueAtTime(0.14, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    osc.connect(gain);
    gain.connect(this.radioGain);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  private playStaticNoise(duration: number) {
    if (!this.ctx || !this.sfxGain || !this.whiteNoiseBuffer || this.muted) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.whiteNoiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, this.ctx.currentTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(this.ctx.currentTime, 0, duration);
  }

  // --- GAMEPLAY SOUND EFFECTS ---
  public playGunshot(type: 'pistol' | 'uzi' | 'shotgun' | 'm16' | 'knife' | 'fists' | 'speargun') {
    if (type === 'knife') {
      this.playKnifeSlash();
      return;
    }
    if (type === 'fists') {
      this.playPunch();
      return;
    }
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (type === 'pistol') {
      this.synthSfxTone(now, 410, 62, 0.14, 'square', 0.48);
      this.playWhiteNoise(now, 0.09, 0.62, 2600);
    } else if (type === 'uzi') {
      this.synthSfxTone(now, 480, 95, 0.085, 'sawtooth', 0.38);
      this.playWhiteNoise(now, 0.055, 0.48, 3200);
    } else if (type === 'shotgun') {
      this.synthSfxTone(now, 230, 28, 0.36, 'sawtooth', 0.84);
      this.playWhiteNoise(now, 0.26, 0.92, 1300);
      setTimeout(() => this.playMechanicalClick(), 270);
    } else if (type === 'm16') {
      this.synthSfxTone(now, 450, 58, 0.16, 'sawtooth', 0.72);
      this.playWhiteNoise(now, 0.13, 0.78, 2200);
    } else if (type === 'speargun') {
      this.synthSfxTone(now, 920, 180, 0.16, 'triangle', 0.44);
      this.playWhiteNoise(now, 0.11, 0.36, 1500);
    }
  }

  public playPunch() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.synthSfxTone(now, 185, 48, 0.11, 'sine', 0.58);
    this.playWhiteNoise(now, 0.06, 0.32, 1100);
  }

  public playPinStrike() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [540, 720, 960].forEach((f, idx) => {
      this.synthSfxTone(now + idx * 0.035, f, f * 0.65, 0.14, 'triangle', 0.28);
    });
    this.playWhiteNoise(now, 0.15, 0.42, 2400);
  }

  public playDartHit() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.synthSfxTone(now, 290, 95, 0.06, 'sine', 0.34);
  }

  public playSlotSpin() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      this.synthSfxTone(now + i * 0.055, 620 + i * 95, 580 + i * 90, 0.04, 'square', 0.14);
    }
  }

  public playDiceRoll() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.07, 0.15].forEach((o) => {
      this.playWhiteNoise(now + o, 0.04, 0.3, 3100);
    });
  }

  public playStadiumCheer() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playWhiteNoise(now, 0.65, 0.45, 1900);
    this.synthSfxTone(now, 440, 660, 0.35, 'sawtooth', 0.22);
  }

  public playKnifeSlash() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.11);

    this.playWhiteNoise(now, 0.1, 0.35, 3800);
  }

  public playScubaSplash() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.synthSfxTone(now, 160, 42, 0.24, 'sine', 0.52);
    this.playWhiteNoise(now, 0.36, 0.55, 950);
  }

  public playScubaBubble() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.08, 0.17].forEach((offset, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      const base = 320 + i * 110 + Math.random() * 80;
      osc.frequency.setValueAtTime(base, now + offset);
      osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + offset + 0.07);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.075);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playSonarPing() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(1120, now + 0.45);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.56);
  }

  public playSalvageFound() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.075);
      gain.gain.setValueAtTime(0.24, now + i * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.24);
    });
  }

  public playMilitaryAlarm() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.35].forEach((offset) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now + offset);
      osc.frequency.linearRampToValueAtTime(340, now + offset + 0.28);
      gain.gain.setValueAtTime(0.22, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.31);
    });
  }

  private synthSfxTone(
    time: number,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainVal: number
  ) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, time);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, time + duration);
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + duration);
  }

  public playExplosion() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.synthSfxTone(now, 140, 18, 0.85, 'sine', 0.95);
    this.playWhiteNoise(now, 0.72, 0.86, 820);
  }

  public playCashRegister() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.frequency.setValueAtTime(1480, now);
    osc2.frequency.setValueAtTime(2220, now + 0.05);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc1.start(now);
    osc1.stop(now + 0.4);
    osc2.start(now + 0.05);
    osc2.stop(now + 0.4);
  }

  public playPhoneRing() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.1, 0.2, 0.3].forEach((offset, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx % 2 === 0 ? 1050 : 1330, now + offset);
      gain.gain.setValueAtTime(0.24, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  public playKeypadBeep(digit: number) {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs = [697, 770, 852, 941];
    const colFreqs = [1209, 1336, 1477];
    const row = Math.floor(digit / 3) % 4;
    const col = digit % 3;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc1.frequency.setValueAtTime(freqs[row], now);
    osc2.frequency.setValueAtTime(colFreqs[col], now);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc1.start(now);
    osc1.stop(now + 0.1);
    osc2.start(now);
    osc2.stop(now + 0.1);
  }

  public playCasinoCard() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playWhiteNoise(this.ctx.currentTime, 0.04, 0.25, 4000);
  }

  public playCasinoWin() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.09);
      gain.gain.setValueAtTime(0.32, now + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + i * 0.09);
      osc.stop(now + i * 0.09 + 0.18);
    });
  }

  public playTireSkid() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playWhiteNoise(this.ctx.currentTime, 0.2, 0.34, 1800);
  }

  public playCarHorn() {
    this.initCtx();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    [370, 466].forEach((f) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public updateCarEngine(
    speed: number,
    inCar: boolean,
    kind: 'car' | 'boat' | 'plane' | 'heli' | 'sub' = 'car'
  ) {
    if (!inCar || this.muted) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      }
      if (this.engineRotorGain && this.ctx) {
        this.engineRotorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      }
      return;
    }
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    if (!this.engineOsc || !this.engineSubOsc || !this.engineFilter || !this.engineGain) {
      this.engineOsc = this.ctx.createOscillator();
      this.engineSubOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineFilter = this.ctx.createBiquadFilter();

      this.engineOsc.type = 'sawtooth';
      this.engineSubOsc.type = 'triangle';
      this.engineOsc.frequency.setValueAtTime(48, this.ctx.currentTime);
      this.engineSubOsc.frequency.setValueAtTime(24, this.ctx.currentTime);
      this.engineGain.gain.setValueAtTime(0.1, this.ctx.currentTime);

      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.setValueAtTime(260, this.ctx.currentTime);

      // Helicopter blade-slap amplitude modulation
      this.engineRotorLfo = this.ctx.createOscillator();
      this.engineRotorGain = this.ctx.createGain();
      this.engineRotorLfo.type = 'sine';
      this.engineRotorLfo.frequency.setValueAtTime(11.5, this.ctx.currentTime);
      this.engineRotorGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.engineRotorLfo.connect(this.engineRotorGain);
      this.engineRotorGain.connect(this.engineGain.gain);
      this.engineRotorLfo.start();

      this.engineOsc.connect(this.engineFilter);
      this.engineSubOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.sfxGain);
      this.engineOsc.start();
      this.engineSubOsc.start();
    }

    const basePitch =
      kind === 'plane'
        ? 88
        : kind === 'heli'
        ? 72
        : kind === 'sub'
        ? 34
        : kind === 'boat'
        ? 38
        : 46;
    const scale =
      kind === 'plane'
        ? 1.8
        : kind === 'heli'
        ? 1.35
        : kind === 'sub'
        ? 1.15
        : kind === 'boat'
        ? 1.9
        : 2.2;
    const targetPitch = basePitch + Math.min(speed * scale, 175);

    this.engineOsc.frequency.setTargetAtTime(targetPitch, this.ctx.currentTime, 0.08);
    this.engineSubOsc.frequency.setTargetAtTime(targetPitch * 0.5, this.ctx.currentTime, 0.08);
    this.engineFilter.frequency.setTargetAtTime(
      kind === 'plane'
        ? 480 + speed * 4
        : kind === 'heli'
        ? 360 + speed * 3.2
        : kind === 'sub'
        ? 180 + speed * 1.4
        : 240 + speed * 2.5,
      this.ctx.currentTime,
      0.1
    );
    this.engineGain.gain.setTargetAtTime(0.13 + Math.min(speed / 120, 0.1), this.ctx.currentTime, 0.08);

    if (this.engineRotorLfo && this.engineRotorGain) {
      this.engineRotorLfo.frequency.setTargetAtTime(kind === 'heli' ? 10.5 + speed * 0.12 : 4, this.ctx.currentTime, 0.1);
      this.engineRotorGain.gain.setTargetAtTime(kind === 'heli' ? 0.055 : 0, this.ctx.currentTime, 0.08);
    }

    if (kind === 'sub') {
      const nowMs = performance.now();
      if (nowMs - this.lastSonarPingAt > 3800) {
        this.lastSonarPingAt = nowMs;
        this.playSonarPing();
      }
    }
  }

  public updateSiren(wantedLevel: number) {
    if (wantedLevel === 0 || this.muted) {
      if (this.sirenGain && this.ctx) {
        this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
      }
      return;
    }
    this.initCtx();
    if (!this.ctx || !this.sfxGain) return;

    if (!this.sirenOsc) {
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenLfo = this.ctx.createOscillator();
      this.sirenGain = this.ctx.createGain();

      const lfoGain = this.ctx.createGain();
      this.sirenLfo.frequency.setValueAtTime(0.85, this.ctx.currentTime);
      lfoGain.gain.setValueAtTime(240, this.ctx.currentTime);

      this.sirenOsc.type = 'sawtooth';
      this.sirenOsc.frequency.setValueAtTime(680, this.ctx.currentTime);

      this.sirenLfo.connect(lfoGain);
      lfoGain.connect(this.sirenOsc.frequency);

      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.sfxGain);

      this.sirenLfo.start();
      this.sirenOsc.start();
    }

    this.sirenGain!.gain.setTargetAtTime(0.14 + wantedLevel * 0.035, this.ctx.currentTime, 0.2);
  }

  private playWhiteNoise(time: number, duration: number, gainVal: number, filterFreq: number) {
    if (!this.ctx || !this.sfxGain || !this.whiteNoiseBuffer) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.whiteNoiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(time, 0, Math.min(0.95, duration));
  }

  private playMechanicalClick() {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    this.playWhiteNoise(this.ctx.currentTime, 0.03, 0.4, 3500);
  }
}

export const soundEngine = new SoundEngine();
