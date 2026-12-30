import { useEffect, useState } from 'react';
import { audioEngine, type AudioState } from '../player/audioEngine';

export function useAudioPlayer(): AudioState {
  const [state, setState] = useState(audioEngine.getState());
  useEffect(() => audioEngine.subscribe(setState), []);
  return state;
}
