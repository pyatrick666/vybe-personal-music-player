export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  artworkUrl: string;
  audioUrl: string;
  licenseUrl: string;
  licenseLabel: string;
  trackUrl: string;
}
export interface JamendoTrack {
  id?: string; name?: string; artist_name?: string; album_name?: string; duration?: number;
  image?: string; album_image?: string; audio?: string; license_ccurl?: string; shareurl?: string; shorturl?: string;
}
export interface JamendoResponse {
  headers?: { status?: string; error_message?: string };
  results?: JamendoTrack[];
}
