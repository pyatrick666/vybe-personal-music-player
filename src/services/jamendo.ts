import type { JamendoResponse, JamendoTrack, Track } from "../types/music";

const API = "https://api.jamendo.com/v3.0";
const TEST_CLIENT_ID = "709fa152";
const clientId = import.meta.env.VITE_JAMENDO_CLIENT_ID?.trim();
export const usingTestClientId = !clientId;

function mapTrack(item: JamendoTrack): Track | null {
  if (!item.id || !item.audio || !item.license_ccurl) return null;
  const licenseUrl = item.license_ccurl;
  const match = licenseUrl.match(/licenses\/([^/]+)\/(\d+\.\d+)/i);
  return {
    id: "jamendo-" + item.id,
    title: item.name || "Untitled track",
    artist: item.artist_name || "Unknown artist",
    album: item.album_name || "Single",
    duration: Number(item.duration || 0),
    artworkUrl: item.image || item.album_image || "",
    audioUrl: item.audio,
    licenseUrl,
    licenseLabel: match ? "CC " + match[1].toUpperCase() + " " + match[2] : "Creative Commons",
    trackUrl: item.shareurl || item.shorturl || "https://www.jamendo.com/",
  };
}

async function request(params: URLSearchParams): Promise<Track[]> {
  params.set("client_id", clientId || TEST_CLIENT_ID);
  params.set("format", "json");
  params.set("limit", "24");
  params.set("audioformat", "mp32");
  params.set("include", "licenses,musicinfo");
  params.set("type", "single albumtrack");
  const response = await fetch(API + "/tracks/?" + params.toString());
  if (!response.ok) throw new Error("Music catalogue error: HTTP " + response.status);
  const data = await response.json() as JamendoResponse;
  if (data.headers?.status !== "success") throw new Error(data.headers?.error_message || "The catalogue could not respond.");
  return (data.results || []).map(mapTrack).filter((track): track is Track => track !== null);
}

export function getFeaturedTracks(tag?: string): Promise<Track[]> {
  const params = new URLSearchParams();
  if (tag && tag !== "All sounds") params.set("fuzzytags", tag.toLowerCase().replace("hip hop", "hiphop"));
  else { params.set("featured", "1"); params.set("groupby", "artist_id"); }
  return request(params);
}

export function searchTracks(query: string): Promise<Track[]> {
  const params = new URLSearchParams({ search: query.trim() });
  return request(params);
}
