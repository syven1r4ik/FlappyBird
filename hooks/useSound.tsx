import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Audio } from 'expo-av';
import { useScore } from '@/hooks/useScore';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Music {
  id: string;
  cost: number;
  available: boolean;
  selected: boolean;
  name: string;
  gradient: readonly [string, string];
}

interface AudioContextType {
  playJump: () => Promise<void>;
  playDie: () => Promise<void>;
  playPoint: () => Promise<void>;
  playLobbyMusic: (play: boolean) => void;
  musics: Music[];
  buyMusic: (musicId: string) => Promise<boolean>;
  selectMusic: (musicId: string) => Promise<void>;
  getSelectedMusic: () => Music | undefined;
  toggleMute: () => Promise<void>;
  isMuted: boolean; 
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

const defaultMusics: Music[] = [
  { id: 'music1', cost: 0, available: true, selected: true, name: "Default", gradient: ["#374151", "#4b5563"]},
  { id: 'music2', cost: 5, available: false, selected: false, name: "Common", gradient: ["#A9A9A9", "#696969"]},
  { id: 'music3', cost: 10, available: false, selected: false, name: "Uncommon", gradient: ["#22ff77ff", "#00a408ff"]},
  { id: 'music4', cost: 25, available: false, selected: false, name: "Rare", gradient: ["#1E90FF", "#1E90FF"]},
  { id: 'music5', cost: 50, available: false, selected: false, name: "Epic", gradient: ["#8A2BE2", "#DA70D6"]},
  { id: 'music6', cost: 100, available: false, selected: false, name: "Legendary", gradient: ["#FFD700", "#FF8C00"]},
];

export const musicImages: Record<string, any> = {
  music1: require('@/assets/sprites/fortniteog.png'),
  music2: require('@/assets/sprites/fortnitewinter.png'),
  music3: require('@/assets/sprites/coral.png'),
  music4: require('@/assets/sprites/fortnitesqueaky.png'),
  music5: require('@/assets/sprites/fortnitetwist.png'),
  music6: require('@/assets/sprites/fortnitestw.png'),
};

export const musicTracks: Record<string, any> = {
  music1: require('@/assets/sounds/lobby.mp3'),
  music2: require('@/assets/sounds/lobby2.mp3'),
  music3: require('@/assets/sounds/lobby3.mp3'),
  music4: require('@/assets/sounds/lobby4.mp3'),
  music5: require('@/assets/sounds/lobby5.mp3'),
  music6: require('@/assets/sounds/lobby6.mp3'),
};

const sounds = {
  jump: require('@/assets/sounds/jump.mp3'),
  die: require('@/assets/sounds/die.mp3'),
  point: require('@/assets/sounds/point.mp3'),
};

export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
  const { totalScore, addToTotalScore } = useScore();

  const jumpSound = useRef<Audio.Sound | null>(null);
  const dieSound = useRef<Audio.Sound | null>(null);
  const lobbySound = useRef<Audio.Sound | null>(null);
  const pointSound = useRef<Audio.Sound | null>(null);

  const prevSelectedId = useRef<string | null>(null);
  const initialLobbyLoaded = useRef(false);

  const [shouldPlayLobby, setShouldPlayLobby] = useState(false);
  const [sfxLoaded, setSfxLoaded] = useState(false);
  const [musics, setMusics] = useState<Music[]>(defaultMusics);
  const [isMuted, setIsMuted] = useState(true);  

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    }).catch(console.error);
  }, []);

  const loadMusics = useCallback(async () => {
    try {
      const storedMusics = await AsyncStorage.getItem('musics');
      if (storedMusics !== null) {
        setMusics(JSON.parse(storedMusics));
      } else {
        await AsyncStorage.setItem('musics', JSON.stringify(defaultMusics));
        setMusics(defaultMusics);
      }
    } catch (error) {
      console.error('Error loading musics:', error);
      setMusics(defaultMusics);
    }
  }, []);

  useEffect(() => {
    loadMusics();
  }, [loadMusics]);

  useEffect(() => {
    let mounted = true;
    const preloadSfx = async () => {
      try {
        const { sound: jump } = await Audio.Sound.createAsync(sounds.jump, { shouldPlay: false });
        const { sound: die } = await Audio.Sound.createAsync(sounds.die, { shouldPlay: false });
        const { sound: point } = await Audio.Sound.createAsync(sounds.point, { shouldPlay: false });
        if (!mounted) {
          await jump.unloadAsync().catch(() => {});
          await die.unloadAsync().catch(() => {});
          await point.unloadAsync().catch(() => {});
          return;
        }
        jumpSound.current = jump;
        pointSound.current = point;
        dieSound.current = die;
        setSfxLoaded(true);
      } catch (error) {
        console.error('SFX preload error:', error);
      }
    };
    preloadSfx();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const tryLoadInitialLobby = async () => {
      if (!sfxLoaded) return;
      if (initialLobbyLoaded.current) return;

      const selected = musics.find(m => m.selected) || defaultMusics[0];
      prevSelectedId.current = selected.id;

      try {
        const { sound: initialMusic } = await Audio.Sound.createAsync(musicTracks[selected.id], {
          shouldPlay: false,
          isLooping: true,
        });
        lobbySound.current = initialMusic;
        initialLobbyLoaded.current = true;

        setShouldPlayLobby(true);
        if (!isMuted) {
          await lobbySound.current.playAsync().catch(console.error);
        }
      } catch (error) {
        console.error('Initial lobby load error:', error);
      }
    };

    tryLoadInitialLobby().catch(console.error);
  }, [musics, sfxLoaded, isMuted]);

  useEffect(() => {
    const handleSelectionChange = async () => {
      if (!initialLobbyLoaded.current) return; 
      const selected = musics.find(m => m.selected);
      const selectedId = selected?.id ?? null;
      if (!selectedId) return;

      if (selectedId === prevSelectedId.current) return; 

      if (lobbySound.current) {
        try { await lobbySound.current.stopAsync(); } catch {}
        try { await lobbySound.current.unloadAsync(); } catch {}
        lobbySound.current = null;
      }

      try {
        const { sound: newSound } = await Audio.Sound.createAsync(musicTracks[selectedId], {
          shouldPlay: false,
          isLooping: true,
        });
        lobbySound.current = newSound;
        prevSelectedId.current = selectedId;
        if (shouldPlayLobby && !isMuted) {
          await lobbySound.current.playAsync().catch(console.error);
        }
      } catch (error) {
        console.error('Error switching lobby sound:', error);
      }
    };

    handleSelectionChange().catch(console.error);
  }, [musics, isMuted]); 

  useEffect(() => {
    if (!initialLobbyLoaded.current || !lobbySound.current) return;
    if (shouldPlayLobby && !isMuted) {
      lobbySound.current.getStatusAsync()
        .then(status => {
          if (!status.isLoaded) return lobbySound.current?.loadAsync(musicTracks[prevSelectedId.current || 'music1'], { isLooping: true });
          return null;
        })
        .then(() => lobbySound.current?.playAsync().catch(console.error))
        .catch(console.error);
    } else {
      lobbySound.current.pauseAsync().catch(console.error);
    }
  }, [shouldPlayLobby, isMuted]); 

  useEffect(() => {
    if (!lobbySound.current) return;
    if (isMuted) {
      lobbySound.current.pauseAsync().catch(console.error);
    } else if (shouldPlayLobby) {
      lobbySound.current.playAsync().catch(console.error);
    }
  }, [isMuted, shouldPlayLobby]);

  const playJump = useCallback(async () => {
    if (isMuted || !jumpSound.current) return; 
    await jumpSound.current.replayAsync().catch(console.error);
  }, [isMuted]);

  const playDie = useCallback(async () => {
    if (isMuted || !dieSound.current) return;
    await dieSound.current.replayAsync().catch(console.error);
  }, [isMuted]);

  const playPoint = useCallback(async () => {
    if (isMuted || !pointSound.current) return;
    await pointSound.current.replayAsync().catch(console.error);
  }, [isMuted]);

  const playLobbyMusic = useCallback((play: boolean) => {
    setShouldPlayLobby(play);
  }, []);

  const buyMusic = async (musicId: string) => {
    const music = musics.find(m => m.id === musicId);
    if (!music || music.available || music.cost > totalScore) return false;

    await addToTotalScore(-music.cost);
    const updated = musics.map(m => m.id === musicId ? { ...m, available: true } : m);
    try {
      await AsyncStorage.setItem('musics', JSON.stringify(updated));
      setMusics(updated);
      return true;
    } catch (error) {
      console.error('Error saving musics after buy:', error);
      return false;
    }
  };

  const selectMusic = async (musicId: string) => {
    const music = musics.find(m => m.id === musicId);
    if (!music || !music.available) return;

    const updated = musics.map(m => ({ ...m, selected: m.id === musicId }));
    try {
      await AsyncStorage.setItem('musics', JSON.stringify(updated));
      setMusics(updated);
    } catch (error) {
      console.error('Error saving musics after select:', error);
    }
  };

  const getSelectedMusic = () => musics.find(m => m.selected);

  useEffect(() => {
    return () => {
      jumpSound.current?.unloadAsync().catch(() => {});
      dieSound.current?.unloadAsync().catch(() => {});
      lobbySound.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const toggleMute = useCallback(async () => {
    const next = !isMuted;
    setIsMuted(next);

    if (next) {
      try { await lobbySound.current?.pauseAsync(); } catch {}
      try { await jumpSound.current?.stopAsync(); } catch {}
      try { await dieSound.current?.stopAsync(); } catch {}
    } else {  
      if (shouldPlayLobby && lobbySound.current) {
        try {
          const status = await lobbySound.current.getStatusAsync();
          if (status.isLoaded && !status.isPlaying) {
            await lobbySound.current.playAsync();
          }
        } catch (err) {
          console.error('Resume lobby after unmute error:', err);
        }
      }
    }
  }, [isMuted, shouldPlayLobby]);

  return (
    <AudioContext.Provider value={{ playJump, playDie, playPoint, playLobbyMusic, musics, buyMusic, selectMusic, getSelectedMusic, toggleMute, isMuted }}>
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};