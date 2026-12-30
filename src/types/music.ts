export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  artworkUrl?: string;
  audioUrl: string;
  provider: string;
  providerTrackUrl: string;
  licenseUrl: string;
  tags: string[];
}

export interface MusicProvider {
  readonly id: string;
  readonly name: string;
  isConfigured(): boolean;
  searchTracks(query: string, limit?: number): Promise<Track[]>;
  getFeaturedTracks(tag: string, limit?: number): Promise<Track[]>;
}

export type RepeatMode = 'off' | 'all' | 'one';
