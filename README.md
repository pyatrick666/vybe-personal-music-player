# VYBE — Personal Music Player

VYBE is an independent personal music player focused on licensed music discovery and a listening experience shaped around the listener.

## Current milestone

**0.1.0 — Web foundation.** Responsive React + TypeScript application shell, navigation, provider configuration guidance and a roadmap toward Android.

## Stack

- React 19, TypeScript and Vite
- React Router and Lucide icons
- Provider-based catalog integration
- Jamendo planned as the first read-only catalog adapter
- Capacitor configuration for a future Android package

## Run locally

```bash
npm install
cp .env.example .env.local
```

Add a read-only Jamendo Client ID to `.env.local` as `VITE_JAMENDO_CLIENT_ID`, then run:

```bash
npm run dev
```

Create an application at https://devportal.jamendo.com/. Never put a provider password or client secret in a `VITE_` variable.

## Music licensing

Review the provider's current API terms and the individual licence for every track. VYBE must display required creator credit and original track links. Do not download, rehost, cache or offer offline access unless the rights explicitly permit it. Commercial use requires the relevant permission. See [docs/LICENSING.md](docs/LICENSING.md).

VYBE is not affiliated with Spotify or Jamendo. The MIT source-code licence does not grant rights to third-party music or artwork.

## Roadmap

1. Responsive web player and licensed catalog integration.
2. Playback queue, playlists and listening history.
3. Supabase authentication and cross-device library sync.
4. Explainable personalized recommendations.
5. Native Android background playback and lock-screen controls.
6. Accessibility, automated tests and release hardening.
