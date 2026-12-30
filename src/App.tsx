import { useEffect, useState } from 'react';
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { Compass, Heart, Home, Search, Play, Pause, SkipBack, SkipForward, Volume2, Music2, LoaderCircle } from 'lucide-react';
import { jamendoProvider } from './providers/jamendo';
import { audioEngine } from './player/audioEngine';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { formatTime } from './utils/formatTime';
import type { Track } from './types/music';

function AppShell() {
  const player = useAudioPlayer();
  const [query, setQuery] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [liked, setLiked] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function searchTracks(term: string) {
    if (!term.trim()) return;
    setLoading(true); setError('');
    try { setTracks(await jamendoProvider.searchTracks(term.trim())); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load tracks.'); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    if (!jamendoProvider.isConfigured()) return;
    setLoading(true);
    jamendoProvider.getFeaturedTracks('indie', 12).then(setTracks)
      .catch(e => setError(e instanceof Error ? e.message : 'Could not load featured tracks.'))
      .finally(() => setLoading(false));
  }, []);

  const toggleLike = (id: string) => setLiked(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const visibleTracks = tracks.filter(track => liked.length === 0 || !location.pathname.endsWith('/library') || liked.includes(track.id));

  function TrackList({ items }: { items: Track[] }) {
    if (!items.length) return <div className="empty"><Music2 size={26}/><p>{jamendoProvider.isConfigured() ? 'No tracks found. Try another search.' : 'Add your Jamendo API client ID to start discovering music.'}</p></div>;
    return <div className="track-list">{items.map((track, index) => <article className="track" key={track.id}>
      <span className="track-index">{String(index + 1).padStart(2, '0')}</span>
      <img src={track.artworkUrl || '/vybe-mark.svg'} alt="" />
      <div className="track-meta"><strong>{track.title}</strong><span>{track.artist} · {track.album}</span></div>
      <a className="license" href={track.licenseUrl} target="_blank" rel="noreferrer">License</a>
      <button className="icon-button" aria-label={liked.includes(track.id) ? 'Unlike track' : 'Like track'} onClick={() => toggleLike(track.id)}><Heart size={17} fill={liked.includes(track.id) ? 'currentColor' : 'none'}/></button>
      <button className="play-button" aria-label={player.currentTrack?.id === track.id && player.isPlaying ? 'Pause' : 'Play'} onClick={() => player.currentTrack?.id === track.id ? audioEngine.toggle() : audioEngine.playTrack(track).catch(() => setError('Playback could not start. Try another track.'))}>{player.currentTrack?.id === track.id && player.isPlaying ? <Pause size={17}/> : <Play size={17}/>}</button>
    </article>)}</div>;
  }

  return <div className="app">
    <aside className="sidebar"><NavLink to="/" className="brand">VYBE<span>.</span></NavLink><nav>
      <NavLink to="/"><Home/>Home</NavLink><NavLink to="/discover"><Compass/>Discover</NavLink><NavLink to="/search"><Search/>Search</NavLink><NavLink to="/library"><Heart/>Your library</NavLink>
    </nav><div className="sidebar-note">GOOD MUSIC. GOOD ENERGY.<br/>ALWAYS IN YOUR OWN LANE.</div></aside>
    <main><header><span>VYBE / PERSONAL PLAYER</span><span className="online-dot">● YOUR SOUND, YOUR SPACE</span></header>
      <Routes>
        <Route path="/" element={<section className="page"><span className="eyebrow">YOUR MUSIC UNIVERSE</span><h1>Find your<br/><em>frequency.</em></h1><p>Independent sounds, fresh discoveries, and a personal library that moves with you.</p><button className="primary" onClick={() => navigate('/discover')}>Explore music <Compass size={16}/></button><div className="section-heading"><div><span className="eyebrow">A PLACE TO START</span><h2>Featured sounds</h2></div><button className="text-button" onClick={() => navigate('/discover')}>See all ↗</button></div>{error && <p className="notice">{error}</p>}{loading ? <div className="loading"><LoaderCircle className="spin"/> Loading tracks…</div> : <TrackList items={tracks.slice(0,5)}/>}</section>}/>
        <Route path="/discover" element={<section className="page compact"><span className="eyebrow">FIND SOMETHING NEW</span><h1>Discover<span className="lime">.</span></h1><p>Explore independent music from the Jamendo catalog.</p>{error && <p className="notice">{error}</p>}{loading ? <div className="loading"><LoaderCircle className="spin"/> Loading…</div> : <TrackList items={tracks}/>}</section>}/>
        <Route path="/search" element={<section className="page compact"><span className="eyebrow">LOOK IT UP</span><h1>Search<span className="lime">.</span></h1><form className="search-form" onSubmit={e => {e.preventDefault(); searchTracks(query);}}><Search/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search artists, tracks, moods…"/><button className="primary" type="submit">Search</button></form>{error && <p className="notice">{error}</p>}{loading ? <div className="loading"><LoaderCircle className="spin"/> Searching…</div> : <TrackList items={tracks}/>}</section>}/>
        <Route path="/library" element={<section className="page compact"><span className="eyebrow">SAVED BY YOU</span><h1>Your library<span className="lime">.</span></h1><p>Your liked tracks stay in this session.</p><TrackList items={visibleTracks.filter(track => liked.includes(track.id))}/></section>}/>
      </Routes>
      <footer>VYBE © 2026 · INDEPENDENT MUSIC, PERSONAL FREQUENCY</footer>
    </main>
    <div className="player-bar"><div className="now-playing">{player.currentTrack ? <><img src={player.currentTrack.artworkUrl || '/vybe-mark.svg'} alt=""/><div><strong>{player.currentTrack.title}</strong><span>{player.currentTrack.artist}</span></div></> : <><div className="art-placeholder"><Music2/></div><div><strong>Nothing playing</strong><span>Choose a track to begin</span></div></>}</div><div className="transport"><div className="transport-buttons"><button aria-label="Previous track" onClick={() => audioEngine.seek(0)}><SkipBack/></button><button className="main-play" aria-label={player.isPlaying ? 'Pause' : 'Play'} onClick={() => audioEngine.toggle().catch(() => setError('Playback could not start.'))} disabled={!player.currentTrack}>{player.isPlaying ? <Pause/> : <Play/>}</button><button aria-label="Restart track" onClick={() => audioEngine.seek(0)}><SkipForward/></button></div><div className="progress"><span>{formatTime(player.currentTime)}</span><input aria-label="Track progress" type="range" min="0" max={player.duration || 0} value={Math.min(player.currentTime, player.duration || 0)} onChange={e => audioEngine.seek(Number(e.target.value))}/><span>{formatTime(player.duration)}</span></div></div><div className="volume"><Volume2/><input aria-label="Volume" type="range" min="0" max="1" step=".01" value={player.volume} onChange={e => audioEngine.setVolume(Number(e.target.value))}/></div></div>
  </div>;
}

export default function App() { return <AppShell/>; }
