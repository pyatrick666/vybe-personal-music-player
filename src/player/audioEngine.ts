import type { Track } from '../types/music';

type Listener = (state: AudioState) => void;
export interface AudioState { currentTrack: Track | null; isPlaying: boolean; currentTime: number; duration: number; volume: number; }

class AudioEngine {
  private audio = new Audio();
  private listeners = new Set<Listener>();
  private state: AudioState = { currentTrack: null, isPlaying: false, currentTime: 0, duration: 0, volume: 0.8 };

  constructor() {
    this.audio.preload = 'metadata';
    this.audio.volume = this.state.volume;
    this.audio.addEventListener('timeupdate', () => this.patch({ currentTime: this.audio.currentTime }));
    this.audio.addEventListener('loadedmetadata', () => this.patch({ duration: this.audio.duration || 0 }));
    this.audio.addEventListener('play', () => this.patch({ isPlaying: true }));
    this.audio.addEventListener('pause', () => this.patch({ isPlaying: false }));
    this.audio.addEventListener('ended', () => this.patch({ isPlaying: false, currentTime: 0 }));
  }

  subscribe(listener: Listener) { this.listeners.add(listener); listener(this.state); return () => { this.listeners.delete(listener); }; }
  getState() { return this.state; }
  private patch(partial: Partial<AudioState>) { this.state = { ...this.state, ...partial }; this.listeners.forEach(listener => listener(this.state)); }

  async playTrack(track: Track) {
    if (this.state.currentTrack?.id !== track.id) {
      this.audio.src = track.audioUrl;
      this.patch({ currentTrack: track, currentTime: 0, duration: track.duration, isPlaying: false });
    }
    await this.audio.play();
  }
  async toggle() { if (this.audio.paused) await this.audio.play(); else this.audio.pause(); }
  seek(seconds: number) { if (Number.isFinite(seconds)) this.audio.currentTime = Math.max(0, Math.min(seconds, this.audio.duration || seconds)); }
  setVolume(volume: number) { const next = Math.max(0, Math.min(1, volume)); this.audio.volume = next; this.patch({ volume: next }); }
  stop() { this.audio.pause(); this.audio.removeAttribute('src'); this.audio.load(); this.patch({ currentTrack: null, currentTime: 0, duration: 0, isPlaying: false }); }
}

export const audioEngine = new AudioEngine();
