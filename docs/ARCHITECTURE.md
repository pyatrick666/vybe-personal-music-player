# VYBE architecture

The client uses React and TypeScript. Pages and shared UI should communicate with provider-independent track models. Playback state is managed independently from catalog adapters. The first planned catalog adapter is Jamendo, with per-track licence metadata and source attribution.

Future milestones: persistent playlists and listening history, Supabase account sync, explainable recommendations, and native Android media-session/background playback through Capacitor.
