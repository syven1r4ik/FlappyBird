import { Canvas, useImage, Image, Group } from "@shopify/react-native-skia";
import { useEffect, useState } from "react";
import { Platform, StatusBar, useWindowDimensions, TouchableOpacity, Image as Img } from "react-native";
import { cancelAnimation, Easing, Extrapolation, interpolate, runOnJS, useAnimatedReaction, useDerivedValue, useFrameCallback, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { GestureHandlerRootView, GestureDetector, Gesture } from "react-native-gesture-handler";
import * as NavigationBar from 'expo-navigation-bar';
import { LinearGradient as Lg } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { birdImages, useScore, pipeImages, bgImages } from "@/hooks/useScore";
import { useAudio } from "@/hooks/useSound";

const GRAVITY = 1000;
const JUMP_FORCE = -500;

const Game = () => {
  const { playJump, playDie, playPoint, playLobbyMusic, toggleMute, isMuted } = useAudio();
  const { width, height } = useWindowDimensions();

  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOverState, setGameOverState] = useState(false);

  const { addToTotalScore, updateTopScore, topScore } = useScore();

  const { getSelectedSkin } = useScore();
  const selectedSkin = getSelectedSkin();
  const birdImage = birdImages[selectedSkin.id];
  const bird = useImage(birdImage);

  const birdWidth = 64;
  const birdHeight = 48;

  const { getSelectedBg } = useScore();
  const selectedBg = getSelectedBg();
  const bgImage = bgImages[selectedBg.id];
  const bg = useImage(bgImage);

  const { getSelectedPipe } = useScore();
  const selectedPipe = getSelectedPipe();
  const topPipeImage = pipeImages[selectedPipe.id][0];
  const bottomPipeImage = pipeImages[selectedPipe.id][1];
  const pipeTop = useImage(topPipeImage);
  const pipeBottom = useImage(bottomPipeImage);

  const pipeWidth = 104;
  const pipeHeight = 550;

  const pipeOffset = useSharedValue(0);
  const pipeX = useSharedValue(width);

  const base = useImage(require("../../assets/sprites/base.png"));
  const baseHeight = 100;

  const birdX = width / 4;
  const birdY = useSharedValue(height / 3);
  const birdYVelocity = useSharedValue(0);

  const birdTransform = useDerivedValue(() => {
    return [{ rotate: interpolate(birdYVelocity.value, [-500, 500], [-0.5, 0.5], Extrapolation.CLAMP) }];
  });

  const birdOrigin = useDerivedValue(() => {
    return { x: width / 4 + birdWidth / 2, y: birdY.value + birdHeight / 2 };
  });

  const gameOver = useSharedValue(false);
  const gameRunning = useSharedValue(false);

  const pipeSpeed = useDerivedValue(() => interpolate(score, [0, 20], [1, 2]));

  const topPipeY = useDerivedValue(() => pipeOffset.value - (pipeHeight / 2));
  const bottomPipeY = useDerivedValue(() => height - (pipeHeight / 2) + pipeOffset.value);

  useEffect(() => {
    if (Platform.OS === 'android') NavigationBar.setVisibilityAsync('hidden');
  }, []);

  useEffect(() => {
    if (gameStarted) {
      gameRunning.value = true;
      moveTheMap();
    }
  }, [gameStarted]);

  const moveTheMap = () => {
    pipeX.value = withSequence(
      withTiming(width, { duration: 0 }),
      withTiming(-(pipeWidth), { duration: 3000 / pipeSpeed.value, easing: Easing.linear }),
      withTiming(width, { duration: 0 })
    );
  };

  const isAABB = (a, b) => {
    "worklet";
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  };

  useAnimatedReaction(
    () => pipeX.value,
    (currentValue, previousValue) => {
      if (!gameRunning.value) return;

      const middle = birdX;

      if (previousValue && currentValue < -100 && previousValue > -100) {
        pipeOffset.value = Math.random() * 400 - 200;
        cancelAnimation(pipeX);
        runOnJS(moveTheMap)();
      }

      if (currentValue !== previousValue && previousValue && currentValue <= middle && previousValue > middle) {
        runOnJS(playPoint)();
        runOnJS(setScore)(score + 1);
      }
    }
  );

  useAnimatedReaction(
    () => birdY.value,
    (currentValue, previousValue) => {
      if (!gameRunning.value) return;

      const padding = 10;

      const birdBox = {
        x: birdX + padding,
        y: birdY.value + padding,
        w: birdWidth - padding * 2,
        h: birdHeight - padding * 2
      };

      const topRect = {
        x: pipeX.value,
        y: topPipeY.value,
        w: pipeWidth,
        h: pipeHeight
      };

      const bottomRect = {
        x: pipeX.value,
        y: bottomPipeY.value,
        w: pipeWidth,
        h: pipeHeight
      };

      if (isAABB(birdBox, topRect) || isAABB(birdBox, bottomRect)) {
        runOnJS(addToTotalScore)(score);
        runOnJS(updateTopScore)(score);
        runOnJS(playDie)();
        gameOver.value = true;
      }

      if (currentValue > height - (baseHeight / 2) || currentValue < 0) {
        runOnJS(addToTotalScore)(score);
        runOnJS(updateTopScore)(score);
        runOnJS(playDie)();
        gameOver.value = true;
      }
    }
  );

  useAnimatedReaction(
    () => gameOver.value,
    (currentValue, previousValue) => {
      if (currentValue && !previousValue) {
        cancelAnimation(pipeX);
        gameRunning.value = false;
        runOnJS(setGameOverState)(true);
      }
    }
  );

  useFrameCallback(({ timeSincePreviousFrame: dt }) => {
    if (!dt || gameOver.value || !gameRunning.value) return;

    birdY.value += birdYVelocity.value * dt / 1000;
    birdYVelocity.value += GRAVITY * dt / 1000;
  });

  const restartGame = () => {
    "worklet";
    birdY.value = height / 3;
    birdYVelocity.value = 0;
    gameOver.value = false;
    pipeX.value = width;
    pipeOffset.value = 0;
    runOnJS(setScore)(0);
    gameRunning.value = true;
    runOnJS(moveTheMap)();
    runOnJS(setGameOverState)(false);
  };

  const startGame = () => setGameStarted(true);

  const gesture = Gesture.Tap().onStart(() => {
    if (gameOver.value) restartGame();
    else {
      birdYVelocity.value = JUMP_FORCE;
      runOnJS(playJump)();
    }
  });

  const isGameInactive = !gameStarted || gameOverState;

  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: isGameInactive ? 'flex' : 'none', backgroundColor: "#0f172a", height: 60, borderTopColor: "#0f172a" },
    });
  }, [isGameInactive, navigation]);

  const digitImages = {
    '0': require('@/assets/sprites/0.png'),
    '1': require('@/assets/sprites/1.png'),
    '2': require('@/assets/sprites/2.png'),
    '3': require('@/assets/sprites/3.png'),
    '4': require('@/assets/sprites/4.png'),
    '5': require('@/assets/sprites/5.png'),
    '6': require('@/assets/sprites/6.png'),
    '7': require('@/assets/sprites/7.png'),
    '8': require('@/assets/sprites/8.png'),
    '9': require('@/assets/sprites/9.png'),
  };

  const ScoreDisplay = ({ score, x, y }) => {
    const points = score.toString();
    const digitWidth = 24;
    const digitHeight = 36;
    const totalWidth = points.length * digitWidth;
    const startX = Math.floor(x - totalWidth / 2);

    return (
      <>
        {points.split('').map((digit, index) => {
          const digitImg = useImage(digitImages[digit]);
          return (
            <Image
              key={index}
              image={digitImg}
              x={startX + index * digitWidth}
              y={y}
              width={digitWidth}
              height={digitHeight}
              fit="contain"
            />
          );
        })}
      </>
    );
  };

  const TopScoreDisplay = ({ score }) => {
    const digits = score.toString().split("").reverse();
    const digitWidth = 24;
    const digitHeight = 36;
    const trophyTop = 20;
    const digitsTop = trophyTop + (50 - digitHeight) / 2; 
    return (
      <>
        <Img
          source={require("@/assets/sprites/trophy.png")}
          style={{
            width: 50,
            height: 50,
            position: "absolute",
            top: trophyTop,
            right: 20 + digits.length * digitWidth + 15,
          }}
          resizeMode="contain"
        />

        {digits.map((d, i) => (
          <Img
            key={i}
            source={digitImages[d]}
            style={{
              width: digitWidth,
              height: digitHeight,
              position: "absolute",
              top: digitsTop,
              right: 20 + i * digitWidth,
            }}
            resizeMode="contain"
          />
        ))}
      </>
    );
  };

  useEffect(() => playLobbyMusic(isGameInactive), [isGameInactive]);

  return (
    <>
      <StatusBar hidden />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <GestureDetector gesture={gesture}>
          <Canvas style={{ width: "100%", height: "100%" }}>
            <Image image={bg} width={width} height={height} fit="cover" />

            <Image image={base} width={width} height={baseHeight} y={height} x={0} fit="cover" />

            {gameStarted && (
              <>
                <Image image={pipeBottom} y={topPipeY} x={pipeX} width={pipeWidth} height={pipeHeight} />
                <Image image={pipeTop} y={bottomPipeY} x={pipeX} width={pipeWidth} height={pipeHeight} />

                <Image image={base} width={width} height={baseHeight} y={height} x={0} fit="cover" />

                <Group transform={birdTransform} origin={birdOrigin}>
                  <Image image={bird} y={birdY} x={birdX} width={birdWidth} height={birdHeight} />
                </Group>

                <ScoreDisplay score={score} x={width / 2} y={100} />
              </>
            )}
          </Canvas>
        </GestureDetector>

        {!gameStarted && (
          <TouchableOpacity
            style={{
              position: "absolute",
              top: height / 2 - 267,
              left: width / 2 - 184,
            }}
            onPress={startGame}
          >
            <Img source={require("../../assets/sprites/message.png")} style={{ width: 368, height: 534 }} />
          </TouchableOpacity>
        )}

        {gameOverState && (
          <TouchableOpacity
            style={{
              position: "absolute",
              top: height / 2 - 42,
              left: width / 2 - 192,
            }}
            onPress={restartGame}
          >
            <Img source={require("../../assets/sprites/gameover.png")} style={{ width: 384, height: 84 }} />
          </TouchableOpacity>
        )}

        {isGameInactive && (
          <>
            <Lg
              colors={["#0f172a", "#1e293b"]}
              style={{
                position: "absolute",
                top: 20,
                left: 20,
                width: 50,
                height: 50,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 25,
              }}
            >
              <TouchableOpacity onPress={toggleMute}>
                <Ionicons
                  name={isMuted ? "volume-mute-outline" : "volume-high-outline"}
                  size={28}
                  color={"#f1f5f9"}
                />
              </TouchableOpacity>
            </Lg>

            <TopScoreDisplay score={topScore} />
          </>
        )}

      </GestureHandlerRootView>
    </>
  );
};

export default Game;