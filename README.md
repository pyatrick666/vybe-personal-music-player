# VYBE — Personal Music Player

VYBE is an independent personal music player for discovering licensed independent music and building a personal listening library.

## Current milestone

**0.2.0 — Music discovery and playback foundation.** The app now includes Jamendo-backed search and featured tracks, a browser audio engine, a responsive player bar, track liking, and license/source links. This is an early implementation; persistence, queues, and mobile background playback are not implemented yet.

## Stack

- React 19, TypeScript and Vite
- React Router and Lucide icons
- Jamendo public Tracks API adapter
- HTML audio playback engine
- Capacitor configuration for a future Android package

## Run locally

```bash
npm install
cp .env.example .env.local
```

Create an application at https://devportal.jamendo.com/ and add its public Client ID to `.env.local`:

```env
VITE_JAMENDO_CLIENT_ID=your_client_id
```

Then start the development server:

```bash
npm run dev
```

See [docs/JAMENDO_SETUP.md](docs/JAMENDO_SETUP.md) for provider setup and attribution notes.

## Music licensing

Review the provider's current API terms and the individual licence for every track. Keep creator credit and the original track link available. Do not download, rehost, cache, redistribute, or offer offline access unless the applicable rights explicitly permit it. Commercial use may require additional permission. See [docs/LICENSING.md](docs/LICENSING.md).

VYBE is not affiliated with Jamendo. The MIT source-code licence does not grant rights to third-party music or artwork.

## Current limitations

- Liked tracks are stored only in in-memory app state and reset on refresh.
- There is no persistent playlist, queue, account, or cross-device sync yet.
- Playback depends on the provider's audio URL, browser support, network availability, and the provider's current terms.
- Android background playback and lock-screen controls are not implemented.
- Automated production build verification is still pending.

## Roadmap

1. Persist likes and playlists locally.
2. Add playback queue, next/previous track behavior, and listening history.
3. Add optional Supabase authentication and cross-device library sync.
4. Improve attribution presentation and accessibility.
5. Implement native Android background playback and lock-screen controls.
6. Add automated tests and release hardening.
