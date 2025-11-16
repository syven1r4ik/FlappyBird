import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Skin {
  id: string;  
  cost: number; 
  available: boolean;
  selected: boolean;
  name: string;
  gradient: readonly [string, string];
}

interface Pipe {
  id: string;  
  cost: number;  
  available: boolean;
  selected: boolean;
  name: string;
  gradient: readonly [string, string];
}

interface Bg {
  id: string;  
  cost: number;  
  available: boolean;
  selected: boolean;
  name: string;
  gradient: readonly [string, string];
}

interface ScoreContextType {
  totalScore: number;
  addToTotalScore: (amount: number) => Promise<void>;
  refreshScore: () => Promise<void>;
  skins: Skin[]; 
  buySkin: (skinId: string) => Promise<boolean>; 
  selectSkin: (skinId: string) => Promise<void>; 
  getSelectedSkin: () => Skin | undefined;  
  pipes: Pipe[];  
  buyPipe: (pipeId: string) => Promise<boolean>;  
  selectPipe: (pipeId: string) => Promise<void>;  
  getSelectedPipe: () => Pipe | undefined; 
  bgs: Bg[];  
  buyBg: (bgId: string) => Promise<boolean>;  
  selectBg: (bgId: string) => Promise<void>;  
  getSelectedBg: () => Bg | undefined; 
  topScore: number;  
  updateTopScore: (score: number) => Promise<void>;  
}

const ScoreContext = createContext<ScoreContextType | undefined>(undefined);


const defaultSkins: Skin[] = [
  { id: 'skin1', cost: 0, available: true, selected: true, name: "Default", gradient: ["#374151", "#4b5563"]},
  { id: 'skin2', cost: 5, available: false, selected: false, name: "Common", gradient: ["#A9A9A9", "#696969"]},
  { id: 'skin3', cost: 10, available: false, selected: false, name: "Uncommon", gradient: ["#22ff77ff", "#00a408ff"]},
  { id: 'skin4', cost: 25, available: false, selected: false, name: "Rare", gradient: ["#1E90FF", "#1E90FF"]},
  { id: 'skin5', cost: 50, available: false, selected: false, name: "Epic", gradient: ["#8A2BE2", "#DA70D6"]},
  { id: 'skin6', cost: 100, available: false, selected: false, name: "Legendary", gradient: ["#FFD700", "#FF8C00"]},
];

const defaultPipes: Pipe[] = [
  { id: 'pipe1', cost: 0, available: true, selected: true, name: "Default", gradient: ["#374151", "#4b5563"]},
  { id: 'pipe2', cost: 5, available: false, selected: false, name: "Common", gradient: ["#A9A9A9", "#696969"]},
  { id: 'pipe3', cost: 10, available: false, selected: false, name: "Uncommon", gradient: ["#22ff77ff", "#00a408ff"]},
  { id: 'pipe4', cost: 25, available: false, selected: false, name: "Rare", gradient: ["#1E90FF", "#1E90FF"]},
  { id: 'pipe5', cost: 50, available: false, selected: false, name: "Epic", gradient: ["#8A2BE2", "#DA70D6"]},
  { id: 'pipe6', cost: 100, available: false, selected: false, name: "Legendary", gradient: ["#FFD700", "#FF8C00"]},
];

const defaultBgs: Bg[] = [
  { id: 'bg1', cost: 0, available: true, selected: true, name: "Default", gradient: ["#374151", "#4b5563"]},
  { id: 'bg2', cost: 5, available: false, selected: false, name: "Night City", gradient: ["#A9A9A9", "#696969"]},
  { id: 'bg3', cost: 10, available: false, selected: false, name: "Winter", gradient: ["#22ff77ff", "#00a408ff"]},
  { id: 'bg4', cost: 25, available: false, selected: false, name: "Beach", gradient: ["#1E90FF", "#1E90FF"]},
  { id: 'bg5', cost: 50, available: false, selected: false, name: "Space", gradient: ["#8A2BE2", "#DA70D6"]},
  { id: 'bg6', cost: 100, available: false, selected: false, name: "Mountain", gradient: ["#FFD700", "#FF8C00"]},
];

export const birdImages: Record<string, any> = {
  skin1: require('@/assets/sprites/yellowbird-upflap.png'),
  skin2: require('@/assets/sprites/bluebird-upflap.png'),
  skin3: require('@/assets/sprites/redbird-upflap.png'),
  skin4: require('@/assets/sprites/cool-birdt.png'),
  skin5: require('@/assets/sprites/dark-mode-bird.png'),
  skin6: require('@/assets/sprites/war-bird.png'),
};

export const pipeImages: Record<string, any> = {
  pipe1: [require('@/assets/sprites/pipe-green.png'), require('@/assets/sprites/pipe-green-upsidedown.png')],  
  pipe2: [require('@/assets/sprites/pipe-red.png'), require('@/assets/sprites/pipe-red-upsidedown.png')],  
  pipe3: [require('@/assets/sprites/pipe-purp.png'), require('@/assets/sprites/pipe-purp-upsidedown.png')], 
  pipe4: [require('@/assets/sprites/pipe-orang.png'), require('@/assets/sprites/pipe-orang-upsidedown.png')],  
  pipe5: [require('@/assets/sprites/pipe-blue.png'), require('@/assets/sprites/pipe-blue-upsidedown.png')],  
  pipe6: [require('@/assets/sprites/pipe-brick.png'), require('@/assets/sprites/pipe-brick-upsidedown.png')],  
};

export const bgImages: Record<string, any> = {
  bg1: require('@/assets/sprites/background-day.png'),  
  bg2: require('@/assets/sprites/newyorkbg.png'),  
  bg3: require('@/assets/sprites/snowybg.png'),  
  bg4: require('@/assets/sprites/beachbg.png'), 
  bg5: require('@/assets/sprites/spacebg.png'),  
  bg6: require('@/assets/sprites/mountainbg.png'),  
};

export const ScoreProvider = ({ children }: { children: React.ReactNode }) => {
  const [totalScore, setTotalScore] = useState(0);
  const [skins, setSkins] = useState<Skin[]>(defaultSkins);  
  const [pipes, setPipes] = useState<Pipe[]>(defaultPipes); 
  const [bgs, setBgs] = useState<Bg[]>(defaultBgs);  
  const [topScore, setTopScore] = useState(0); 

  const loadTotalScore = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('totalScore');
      if (stored !== null) setTotalScore(parseInt(stored, 10));
    } catch (error) {
      console.error('Error loading score:', error);
    }
  }, []);

  const loadTopScore = useCallback(async () => {  
    try {
      const stored = await AsyncStorage.getItem('topScore');
      if (stored !== null) setTopScore(parseInt(stored, 10));
    } catch (error) {
      console.error('Error loading top score:', error);
    }
  }, []);

  const loadSkins = useCallback(async () => {
    try {
      const storedSkins = await AsyncStorage.getItem('skins');
      if (storedSkins !== null) {
        setSkins(JSON.parse(storedSkins));
      } else {
        await AsyncStorage.setItem('skins', JSON.stringify(defaultSkins));
        setSkins(defaultSkins);
      }
    } catch (error) {
      console.error('Error loading skins:', error);
      setSkins(defaultSkins); 
    }
  }, []);

  const loadPipes = useCallback(async () => {
    try {
      const storedPipes = await AsyncStorage.getItem('pipes');
      if (storedPipes !== null) {
        setPipes(JSON.parse(storedPipes));
      } else {
        await AsyncStorage.setItem('pipes', JSON.stringify(defaultPipes));
        setPipes(defaultPipes);
      }
    } catch (error) {
      console.error('Error loading pipes:', error);
      setPipes(defaultPipes);  
    }
  }, []);

  const loadBgs = useCallback(async () => {
    try {
      const storedBgs = await AsyncStorage.getItem('bgs');
      if (storedBgs !== null) {
        setBgs(JSON.parse(storedBgs));
      } else {
        await AsyncStorage.setItem('bgs', JSON.stringify(defaultBgs));
        setBgs(defaultBgs);
      }
    } catch (error) {
      console.error('Error loading bgs:', error);
      setBgs(defaultBgs);  
    }
  }, []);

  useEffect(() => {
    loadTotalScore();
    loadTopScore(); 
    loadSkins();
    loadPipes(); 
    loadBgs();  
  }, [loadTotalScore, loadTopScore, loadSkins, loadPipes, loadBgs]);

  const addToTotalScore = async (amount: number) => {
    const newTotal = totalScore + amount;
    try {
      await AsyncStorage.setItem('totalScore', newTotal.toString());
      setTotalScore(newTotal);
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const updateTopScore = async (score: number) => {  
    if (score > topScore) {
      try {
        await AsyncStorage.setItem('topScore', score.toString());
        setTopScore(score);
      } catch (error) {
        console.error('Error saving top score:', error);
      }
    }
  };

  const buySkin = async (skinId: string) => {
    const skin = skins.find(s => s.id === skinId);
    if (!skin || skin.available || skin.cost > totalScore) {
      return false;  
    }

    await addToTotalScore(-skin.cost); 

    const updatedSkins = skins.map(s => s.id === skinId ? { ...s, available: true } : s);
    try {
      await AsyncStorage.setItem('skins', JSON.stringify(updatedSkins));
      setSkins(updatedSkins);
      return true;
    } catch (error) {
      console.error('Error saving skins after buy:', error);
      return false;
    }
  };

  const buyPipe = async (pipeId: string) => {
    const pipe = pipes.find(s => s.id === pipeId);
    if (!pipe || pipe.available || pipe.cost > totalScore) {
      return false;  
    }
    await addToTotalScore(-pipe.cost);  
    const updatedPipes = pipes.map(s => s.id === pipeId ? { ...s, available: true } : s);
    try {
      await AsyncStorage.setItem('pipes', JSON.stringify(updatedPipes));
      setPipes(updatedPipes);
      return true;
    } catch (error) {
      console.error('Error saving pipes after buy:', error);
      return false;
    }
  };

  const buyBg = async (bgId: string) => {
    const bg = bgs.find(s => s.id === bgId);
    if (!bg || bg.available || bg.cost > totalScore) {
      return false; 
    }

    await addToTotalScore(-bg.cost); 

    const updatedBgs = bgs.map(s => s.id === bgId ? { ...s, available: true } : s);
    try {
      await AsyncStorage.setItem('bgs', JSON.stringify(updatedBgs));
      setBgs(updatedBgs);
      return true;
    } catch (error) {
      console.error('Error saving bgs after buy:', error);
      return false;
    }
  };

  const selectSkin = async (skinId: string) => {
    const skin = skins.find(s => s.id === skinId);
    if (!skin || !skin.available) return;  

    const updatedSkins = skins.map(s => ({
      ...s,
      selected: s.id === skinId,  
    }));

    try {
      await AsyncStorage.setItem('skins', JSON.stringify(updatedSkins));
      setSkins(updatedSkins);
    } catch (error) {
      console.error('Error saving skins after select:', error);
    }
  };

  const selectPipe = async (pipeId: string) => {
    const pipe = pipes.find(s => s.id === pipeId);
    if (!pipe || !pipe.available) return; 

    const updatedPipes = pipes.map(s => ({
      ...s,
      selected: s.id === pipeId,  
    }));

    try {
      await AsyncStorage.setItem('pipes', JSON.stringify(updatedPipes));
      setPipes(updatedPipes);
    } catch (error) {
      console.error('Error saving pipes after select:', error);
    }
  };

  const selectBg = async (bgId: string) => {
    const bg = bgs.find(s => s.id === bgId);
    if (!bg || !bg.available) return; 

    const updatedBgs = bgs.map(s => ({
      ...s,
      selected: s.id === bgId, 
    }));

    try {
      await AsyncStorage.setItem('bgs', JSON.stringify(updatedBgs));
      setBgs(updatedBgs);
    } catch (error) {
      console.error('Error saving bgs after select:', error);
    }
  };

  const getSelectedSkin = () => skins.find(s => s.selected);

  const getSelectedPipe = () => pipes.find(s => s.selected);

  const getSelectedBg = () => bgs.find(s => s.selected);

  const refreshScore = loadTotalScore;

  return (
    <ScoreContext.Provider value={{ totalScore, addToTotalScore, refreshScore, skins, buySkin, selectSkin, getSelectedSkin, pipes, buyPipe, selectPipe, getSelectedPipe, bgs, buyBg, selectBg, getSelectedBg, topScore, updateTopScore }}>
      {children}
    </ScoreContext.Provider>
  );
};

export const useScore = () => {
  const context = useContext(ScoreContext);
  if (!context) throw new Error('useScore must be used within ScoreProvider');
  return context;
};