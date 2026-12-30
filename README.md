# VYBE — Personal Music Player

VYBE is an independent personal music discovery and listening app built with React, TypeScript and Vite. An Android version is planned through Capacitor.

## First milestone

- Responsive desktop and mobile interface
- Home, Discover, Search, Library and Liked Tracks views
- Jamendo featured-track discovery and search
- Browser audio playback, seeking, volume, shuffle, repeat and queue
- Track-level artist, source and Creative Commons attribution

Likes and queue are currently held in memory for the active browser session. Supabase accounts, persistent playlists, listening history, personalized recommendations and native Android background playback are later milestones.

## Run locally

1. Install Node.js 20 or newer.
2. Clone this repository and run npm install.
3. Copy .env.example to .env.local.
4. Set VITE_JAMENDO_CLIENT_ID to your own Jamendo read-only Client ID.
5. Run npm run dev. Run npm run build to verify the production build.

The app falls back to Jamendo's documented shared testing Client ID when no environment variable is set. This fallback is for read-API testing only. Register your own application for regular development.

## Music and licensing

The initial catalogue adapter uses the Jamendo API. Tracks stream from the provider; VYBE does not download tracks or offer offline copies. Tracks are shown only when the API returns both an audio stream and a licence URL. The interface displays the licence and links each track to its source page.

Review each track's individual Creative Commons licence and comply with its attribution and usage conditions. Jamendo's API terms describe free API use for non-commercial purposes, prohibit designing the app for offline access or content caching, require provider and creator attribution with a direct source backlink, and require a separate arrangement for commercial use. Do not monetize or distribute a commercial version using this provider without written permission and appropriate licences.

- API terms: https://devportal.jamendo.com/api_terms_of_use
- Track API docs: https://developer.jamendo.com/v3.0/tracks
- Developer portal: https://devportal.jamendo.com/

VYBE is independent and is not affiliated with or endorsed by Jamendo or Spotify.

## Environment

VITE_JAMENDO_CLIENT_ID — Jamendo read-only API Client ID.

Never put a Jamendo OAuth client secret, Supabase service-role key or other private credential in a VITE_ variable.

## Project structure

- src/components — reusable UI components (to be extracted as the app grows)
- src/hooks — playback state and browser audio lifecycle
- src/services — music catalogue provider adapters
- src/types — shared track and API types
- src/App.tsx — application shell and views
- src/styles.css — responsive VYBE design system

## Roadmap

1. First working web player and licensed catalogue integration
2. Improve search, filtering, track details and playback resilience
3. Supabase authentication, persistent playlists and listening history
4. Transparent personalized recommendation engine
5. Capacitor Android app and native background playback
6. Additional providers after reviewing their API terms and licences
