import { useCallback, useEffect, useRef, useState } from 'react';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

// Adjust the relative path if your assets folder lives elsewhere.
const SOURCES = {
  tap: require('../../assets/sounds/tap.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  success: require('../../assets/sounds/success.wav'),
};

/**
 * Preloads short UI sounds once and replays them instantly.
 * - respects the silent switch on iOS
 * - mixes with music/podcasts instead of stopping them
 * - never throws (sound is decoration, not critical)
 */
export default function useUiSounds(initialEnabled = true) {
  const players = useRef({});
  const enabledRef = useRef(initialEnabled);
  const [enabled, setEnabled] = useState(initialEnabled);

  useEffect(() => {
    try {
      setAudioModeAsync({
        playsInSilentMode: false,
        interruptionMode: 'mixWithOthers',
        shouldPlayInBackground: false,
      }).catch(() => {});
    } catch {}

    Object.entries(SOURCES).forEach(([name, source]) => {
      try {
        const player = createAudioPlayer(source);
        player.volume = 0.35;
        players.current[name] = player;
      } catch {}
    });

    return () => {
      Object.values(players.current).forEach((p) => {
        try {
          p.remove();
        } catch {}
      });
      players.current = {};
    };
  }, []);

  const play = useCallback((name) => {
    if (!enabledRef.current) return;
    const player = players.current[name];
    if (!player) return;
    try {
      player.seekTo(0);
      player.play();
    } catch {}
  }, []);

  const toggle = useCallback(() => {
    enabledRef.current = !enabledRef.current;
    setEnabled(enabledRef.current);
  }, []);

  return { play, enabled, toggle };
}
