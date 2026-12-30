import { useEffect, useMemo, useState } from "react";
import {
  AudioLines, ArrowRight, Check, Compass, Disc3, Heart, Home, Library, ListMusic,
  LoaderCircle, Music2, Pause, Play, Search, Shuffle, SkipBack, SkipForward,
  Sparkles, Volume2, VolumeX, X, Repeat, Headphones
} from "lucide-react";
import { getFeaturedTracks, searchTracks, usingTestClientId } from "./services/jamendo";
import { useAudioPlayer } from "./hooks/useAudioPlayer";
import type { Track } from "./types/music";

type View = "Home" | "Discover" | "Your Library" | "Liked Tracks" | "Search";
const moods = ["All sounds", "Chill", "Electronic", "Jazz", "Indie", "Ambient", "Hip Hop"];

function duration(value: number) {
  if (!value) return "--:--";
  return Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0");
}

export default function App() {
  const [view, setView] = useState<View>("Home");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [query, setQuery] = useState("");
  const [mood, setMood] = useState("All sounds");
  const [liked, setLiked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [queueOpen, setQueueOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const player = useAudioPlayer();

  const shown = useMemo(() => view === "Liked Tracks" ? tracks.filter((track) => liked.includes(track.id)) : tracks, [view, tracks, liked]);

  useEffect(() => {
    let alive = true;
    getFeaturedTracks().then((items) => { if (alive) { setTracks(items); if (!items.length) setError("No playable tracks returned. Try searching for a genre."); } })
      .catch((reason: unknown) => { if (alive) setError(reason instanceof Error ? reason.message : "Catalogue unavailable."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (view !== "Search" || query.trim().length < 2) return;
    const timer = window.setTimeout(() => {
      setLoading(true); setError("");
      searchTracks(query).then(setTracks)
        .then(() => setError(""))
        .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Search unavailable."))
        .finally(() => setLoading(false));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [view, query]);

  const changeView = (next: View) => { setView(next); setMenuOpen(false); if (next !== "Search") setQuery(""); };
  const changeMood = async (next: string) => {
    setMood(next); setView("Discover"); setLoading(true); setError("");
    try { setTracks(await getFeaturedTracks(next)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Could not load this mood."); }
    finally { setLoading(false); }
  };
  const play = (track: Track) => { void player.playTrack(track, shown.length ? shown : tracks); };
  const toggleLike = (track: Track) => setLiked((items) => items.includes(track.id) ? items.filter((id) => id !== track.id) : [...items, track.id]);

  const heading = view === "Search" ? "Search the catalogue" : view === "Liked Tracks" ? "Your liked tracks" : view === "Your Library" ? "Your listening space" : view === "Discover" ? "Find a new frequency" : "A little more you, in every track.";
  const subheading = view === "Search" ? "Find tracks, artists and sounds to add to your queue." : view === "Liked Tracks" ? "The tracks you've saved during this session." : view === "Your Library" ? "Your personal collection starts with the music you play and save." : "Independent sounds. Unexpected favourites. A space that feels like yours.";

  const nav: { label: View; icon: typeof Home }[] = [
    { label: "Home", icon: Home }, { label: "Discover", icon: Compass },
    { label: "Your Library", icon: Library }, { label: "Liked Tracks", icon: Heart }
  ];

  return (
    <div className="app-shell">
      <aside className={"sidebar" + (menuOpen ? " open" : "")}>
        <div className="brand"><span className="brand-icon"><AudioLines size={22} /></span><span>VYBE<span className="lime">.</span><small>PERSONAL MUSIC SPACE</small></span><button className="mobile-close" onClick={() => setMenuOpen(false)}><X size={18} /></button></div>
        <p className="side-label">YOUR SPACE</p>
        <nav>{nav.map((item) => { const Icon = item.icon; return <button key={item.label} className={"nav-item" + (view === item.label ? " active" : "")} onClick={() => changeView(item.label)}><Icon size={18} /><span>{item.label}</span>{item.label === "Liked Tracks" && liked.length > 0 && <small>{liked.length}</small>}</button>; })}</nav>
        <div className="side-rule" />
        <p className="side-label">YOUR LISTENING</p>
        <div className="side-note"><Headphones size={18} /><div><strong>Make it yours</strong><span>Play, save and explore. Your taste shapes what comes next.</span></div></div>
        <div className="side-profile"><span>P</span><div><strong>Personal space</strong><small>Guest session</small></div><i /></div>
      </aside>
      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close menu" />}

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><ListMusic size={21} /></button>
          <div className="crumb">VYBE <span>/</span> {view.toUpperCase()}</div>
          <label className="search"><Search size={17} /><input value={query} placeholder="Search tracks, artists, moods..." onFocus={() => setView("Search")} onChange={(event) => { setQuery(event.target.value); setView("Search"); }} /></label>
          <span className="avatar">P</span>
        </header>

        <div className="content">
          {usingTestClientId && <div className="notice"><i />Using Jamendo's shared testing Client ID. Add your own ID before sharing a live build.<a href="https://devportal.jamendo.com/" target="_blank" rel="noreferrer">Get your ID <ArrowRight size={13} /></a></div>}
          <div className="intro"><div><span className="eyebrow">— YOUR SOUND, YOUR SPACE</span><h1>{heading}</h1><p>{subheading}</p></div><span className="live-status"><i /> MUSIC, ON YOUR TERMS</span></div>

          {(view === "Home" || view === "Discover") && <section className="hero">
            <div className="hero-copy"><span className="hero-kicker"><Sparkles size={14} /> A NEW WAY TO TUNE IN</span><h2>Find your<br /><em>own frequency.</em></h2><p>Independent sounds. Unexpected favourites. A listening space that feels like yours.</p><button onClick={() => document.getElementById("discoveries")?.scrollIntoView({ behavior: "smooth" })}>Explore the sounds <ArrowRight size={16} /></button><small>● CURATED FROM INDEPENDENT MUSIC</small></div>
            <div className="hero-art"><div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="vinyl"><div><AudioLines size={28} /></div></div><span className="sticker">PLAY<br />YOUR<br />WAY</span><b>✳</b></div>
            <span className="hero-count">01 <i>/</i> 04</span>
          </section>}

          {(view === "Home" || view === "Discover") && <section className="moods"><div className="section-head"><div><small>FOLLOW A FEELING</small><h2>What's your vibe?</h2></div><span>PICK A DIRECTION</span></div><div className="chips">{moods.map((item, index) => <button key={item} className={mood === item ? "selected" : ""} onClick={() => void changeMood(item)}>{index === 0 ? <AudioLines size={14} /> : <i className={"dot dot-" + index} />}{item}{mood === item && <Check size={13} />}</button>)}</div></section>}

          {player.error && <div className="error">{player.error}</div>}
          {error && <div className="error">{error}</div>}
          <div className="layout" id="discoveries">
            <section className="catalogue">
              <div className="section-head"><div><small>{view === "Search" ? "RESULTS" : view === "Liked Tracks" ? "YOUR COLLECTION" : "A GOOD PLACE TO START"}</small><h2>{view === "Search" ? (query ? "Matches for “" + query + "”" : "Start with a search") : view === "Liked Tracks" ? "Saved for later" : "Fresh discoveries"}</h2></div><span className="count">{shown.length} TRACKS · LIVE CATALOGUE</span></div>
              {loading ? <div className="loading"><LoaderCircle className="spin" size={22} /> Finding your next favourite...</div> : shown.length === 0 ? <div className="empty"><Music2 size={25} /><strong>{view === "Liked Tracks" ? "Nothing saved just yet" : "No tracks to show"}</strong><span>{view === "Liked Tracks" ? "Tap a heart to keep a track close." : "Try another search or choose a different mood."}</span></div> : <>
                {view !== "Search" && view !== "Liked Tracks" && <div className="cards">{shown.slice(0, 4).map((track) => <article className="card" key={track.id}><button className="artwork" onClick={() => play(track)}>{track.artworkUrl ? <img src={track.artworkUrl} alt={track.album + " artwork"} /> : <span>V.</span>}<i><Play size={18} fill="currentColor" /></i></button><div className="card-meta"><div><a href={track.trackUrl} target="_blank" rel="noreferrer">{track.title}</a><small>{track.artist}</small></div><button className={"heart" + (liked.includes(track.id) ? " liked" : "")} onClick={() => toggleLike(track)} aria-label="Like track"><Heart size={17} fill={liked.includes(track.id) ? "currentColor" : "none"} /></button></div><div className="licence"><span>{track.licenseLabel}</span><b>JAMENDO</b></div></article>)}</div>}
                <div className="track-list"><div className="track-head"><span>TRACK</span><span>ALBUM</span><span>LICENCE</span><span>TIME</span></div>
                  {shown.map((track, index) => <div className={"track" + (player.current?.id === track.id ? " current" : "")} key={track.id}>
                    <button className="track-number" onClick={() => play(track)}>{player.current?.id === track.id && player.playing ? <AudioLines size={15} /> : <><span>{String(index + 1).padStart(2, "0")}</span><Play size={14} /></>}</button>
                    <button className="track-thumb" onClick={() => play(track)}>{track.artworkUrl ? <img src={track.artworkUrl} alt="" /> : "V."}</button>
                    <div className="track-info"><a href={track.trackUrl} target="_blank" rel="noreferrer">{track.title}</a><small>{track.artist}</small></div>
                    <span className="album">{track.album}</span><span className="licence-text">{track.licenseLabel}</span><span className="time">{duration(track.duration)}</span>
                    <button className={"heart row-heart" + (liked.includes(track.id) ? " liked" : "")} onClick={() => toggleLike(track)} aria-label="Like track"><Heart size={16} fill={liked.includes(track.id) ? "currentColor" : "none"} /></button>
                    <a className="source-link" href={track.trackUrl} target="_blank" rel="noreferrer" aria-label="Open source">↗</a>
                  </div>)}
                </div>
              </>}
              <div className="credit">Music catalogue powered by <a href="https://www.jamendo.com/" target="_blank" rel="noreferrer">Jamendo ↗</a> · Each track links to its creator and licence.</div>
            </section>
            <aside className="right">
              <section className="side-card listening"><small>YOUR LISTENING CORNER</small><div className="big-disc"><Disc3 size={62} /><b>V.</b></div><h3>Good music.<br /><em>Good company.</em></h3><p>Your next favourite track might be one play away.</p><button onClick={() => changeView("Discover")}>Explore catalogue <ArrowRight size={14} /></button></section>
              <section className="side-card up-next"><small>UP NEXT</small><h3>On your queue</h3>{player.queue.slice(player.index + 1, player.index + 4).length ? player.queue.slice(player.index + 1, player.index + 4).map((track) => <div className="mini-track" key={track.id}>{track.artworkUrl ? <img src={track.artworkUrl} alt="" /> : <span>V.</span>}<div><b>{track.title}</b><small>{track.artist}</small></div></div>) : <p>Your queue is waiting for a first track.</p>}<button className="queue-link" onClick={() => setQueueOpen(true)}>View listening queue <ArrowRight size={13} /></button></section>
              <div className="creator-note"><Check size={16} /><div><b>Creator-first listening</b><span>Track pages link back to the artist and show the available Creative Commons licence.</span></div></div>
            </aside>
          </div>
          <footer className="footer"><span>VYBE © 2026</span><span>BUILT FOR THE LOVE OF LISTENING</span><span>NOT AFFILIATED WITH JAMENDO</span></footer>
        </div>
      </main>

      {queueOpen && <div className="queue-overlay" onClick={() => setQueueOpen(false)}><section className="queue-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-head"><div><small>YOUR SESSION</small><h2>Listening queue</h2></div><button onClick={() => setQueueOpen(false)}><X size={19} /></button></div>{player.queue.map((track, index) => <button className={"drawer-track" + (index === player.index ? " active" : "")} key={track.id} onClick={() => void player.playTrack(track, player.queue)}>{track.artworkUrl ? <img src={track.artworkUrl} alt="" /> : <span>V.</span>}<div><b>{track.title}</b><small>{track.artist}</small></div>{index === player.index && <AudioLines size={16} />}</button>)}{!player.queue.length && <p className="empty">Play a track to start your queue.</p>}<small className="drawer-foot">Queue is temporary and clears when this page session ends.</small></section></div>}

      <footer className="player">
        <div className="now-playing">{player.current?.artworkUrl ? <img src={player.current.artworkUrl} alt="" /> : <span className="player-cover">V.</span>}<div><b>{player.current?.title || "Choose your first track"}</b><small>{player.current?.artist || "Your listening space starts here"}</small></div>{player.current && <a href={player.current.trackUrl} target="_blank" rel="noreferrer">↗</a>}</div>
        <div className="controls"><div><button className={player.shuffle ? "on" : ""} onClick={() => player.setShuffle(!player.shuffle)} aria-label="Shuffle"><Shuffle size={15} /></button><button onClick={() => void player.skip(-1)} aria-label="Previous"><SkipBack size={18} fill="currentColor" /></button><button className="play-button" disabled={!player.current} onClick={() => void player.toggle()} aria-label="Play or pause">{player.playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button><button onClick={() => void player.skip(1)} aria-label="Next"><SkipForward size={18} fill="currentColor" /></button><button className={player.repeat ? "on" : ""} onClick={() => player.setRepeat(!player.repeat)} aria-label="Repeat"><Repeat size={15} /></button></div><div className="seek"><span>{duration(player.time)}</span><input type="range" min="0" max={player.duration || player.current?.duration || 0} value={Math.min(player.time, player.duration || player.current?.duration || 0)} onChange={(event) => player.seek(Number(event.target.value))} disabled={!player.current} /><span>{duration(player.duration || player.current?.duration || 0)}</span></div></div>
        <div className="player-tools"><button onClick={() => setQueueOpen(true)} aria-label="Queue"><ListMusic size={18} /></button>{player.volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}<input type="range" min="0" max="1" step="0.01" value={player.volume} onChange={(event) => player.setVolume(Number(event.target.value))} aria-label="Volume" /></div>
      </footer>
      <audio ref={player.audioRef} preload="none" />
      <nav className="mobile-nav"><button onClick={() => changeView("Home")}><Home size={18} /><span>Home</span></button><button onClick={() => changeView("Discover")}><Compass size={18} /><span>Discover</span></button><button onClick={() => changeView("Your Library")}><Library size={18} /><span>Library</span></button><button onClick={() => changeView("Liked Tracks")}><Heart size={18} /><span>Liked</span></button></nav>
    </div>
  );
}
