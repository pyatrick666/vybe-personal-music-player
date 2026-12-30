import type { MusicProvider, Track } from '../types/music';

const API = 'https://api.jamendo.com/v3.0';
const clientId = import.meta.env.VITE_JAMENDO_CLIENT_ID as string | undefined;

type JamendoTrack = {
  id: string; name: string; artist_name: string; album_name?: string;
  duration: number; image?: string; audio: string; shareurl: string;
  license_ccurl?: string; tags?: string;
};

export class JamendoProvider implements MusicProvider {
  readonly id = 'jamendo';
  readonly name = 'Jamendo';
  isConfigured() { return Boolean(clientId); }

  private async request(params: Record<string, string>): Promise<Track[]> {
    if (!clientId) throw new Error('Add VITE_JAMENDO_CLIENT_ID to your .env file to enable Jamendo.');
    const url = new URL(`${API}/tracks/`);
    url.search = new URLSearchParams({ client_id: clientId, format: 'json', audioformat: 'mp32', include: 'licenses', limit: '20', ...params }).toString();
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Jamendo request failed (${response.status}).`);
    const payload = await response.json() as { results?: JamendoTrack[] };
    return (payload.results ?? []).filter(track => track.audio).map(track => ({
      id: `jamendo:${track.id}`, title: track.name, artist: track.artist_name,
      album: track.album_name ?? 'Single', duration: track.duration,
      artworkUrl: track.image, audioUrl: track.audio, provider: this.name,
      providerTrackUrl: track.shareurl, licenseUrl: track.license_ccurl ?? 'https://creativecommons.org/',
      tags: (track.tags ?? '').split(' ').filter(Boolean),
    }));
  }

  searchTracks(query: string, limit = 20) {
    return this.request({ namesearch: query, limit: String(limit) });
  }

  getFeaturedTracks(tag: string, limit = 20) {
    return this.request({ tags: tag, order: 'popularity_total', limit: String(limit) });
  }
}

export const jamendoProvider = new JamendoProvider();
