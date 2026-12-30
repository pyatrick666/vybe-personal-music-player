import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "../types/music";

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.72);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [error, setError] = useState("");
  const current = queue[index] || null;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setTime(audio.currentTime || 0);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onError = () => { setPlaying(false); setError("This stream is unavailable. Try another track."); };
    const onEnded = () => {
      if (repeat) { audio.currentTime = 0; void audio.play().catch(onError); return; }
      const next = shuffle ? Math.floor(Math.random() * queue.length) : index + 1;
      if (next >= queue.length || next === index) { setPlaying(false); return; }
      setIndex(next); setTime(0); audio.src = queue[next].audioUrl; void audio.play().catch(onError);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
    };
  }, [index, queue, repeat, shuffle]);

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const playTrack = useCallback(async (track: Track, list: Track[]) => {
    const nextQueue = list.length ? list : [track];
    const nextIndex = nextQueue.findIndex((item) => item.id === track.id);
    const audio = audioRef.current;
    setQueue(nextQueue); setIndex(nextIndex < 0 ? 0 : nextIndex);
    setTime(0); setDuration(track.duration); setError("");
    if (!audio) return;
    audio.pause(); audio.src = track.audioUrl;
    try { await audio.play(); setPlaying(true); }
    catch { setPlaying(false); setError("Playback could not start. Check your connection or try another track."); }
  }, []);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.paused) {
      try { await audio.play(); setPlaying(true); setError(""); }
      catch { setPlaying(false); setError("Playback could not start. Check your connection."); }
    } else { audio.pause(); setPlaying(false); }
  }, [current]);

  const skip = useCallback(async (direction: 1 | -1) => {
    const audio = audioRef.current;
    if (!audio || !queue.length) return;
    if (direction === -1 && audio.currentTime > 3) { audio.currentTime = 0; setTime(0); return; }
    let next = index + direction;
    if (next >= queue.length) next = repeat ? 0 : index;
    if (next < 0) next = repeat ? queue.length - 1 : 0;
    if (next === index) return;
    setIndex(next); setTime(0); setError(""); audio.src = queue[next].audioUrl;
    try { await audio.play(); setPlaying(true); }
    catch { setPlaying(false); setError("The selected track could not be played."); }
  }, [index, queue, repeat]);

  const seek = (value: number) => {
    if (audioRef.current && Number.isFinite(value)) { audioRef.current.currentTime = value; setTime(value); }
  };

  return { audioRef, queue, index, current, playing, time, duration, volume, shuffle, repeat, error, playTrack, toggle, skip, seek, setVolume, setShuffle, setRepeat };
}
