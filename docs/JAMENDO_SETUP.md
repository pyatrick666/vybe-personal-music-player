# Jamendo provider setup

1. Create a Jamendo developer application at https://devportal.jamendo.com/.
2. Copy the application's public Client ID.
3. In the project root, create `.env.local` from `.env.example`.
4. Set `VITE_JAMENDO_CLIENT_ID=your_client_id`.
5. Restart the Vite dev server after changing environment variables.

VYBE uses Jamendo's public Tracks API for search and featured tracks. The client ID is a public browser configuration value, not a secret. Never place a client secret, password, or private API credential in a `VITE_` variable.

## Track rights and attribution

Each result includes its provider track page and the licence URL returned by the API. Check the current licence for each track before using it outside personal listening. Keep creator and source attribution visible in any public-facing use. API availability does not mean every track is cleared for commercial use, redistribution, downloads, or offline playback.

The provider may change API behavior, availability, fields, rate limits, or terms. Consult the official Jamendo API documentation and terms before release:
- https://developer.jamendo.com/v3.0
- https://www.jamendo.com/legal
