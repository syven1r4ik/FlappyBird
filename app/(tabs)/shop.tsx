import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect } from "react";
import { useFocusEffect, useNavigation } from "expo-router";
import { birdImages, pipeImages, bgImages, useScore } from "@/hooks/useScore";
import { useAudio, musicImages } from "@/hooks/useSound";

const Index = () => {
  const navigation = useNavigation();
  const { totalScore, refreshScore, skins, buySkin, selectSkin, pipes, buyPipe, selectPipe, bgs, buyBg, selectBg } = useScore();
  const { musics, buyMusic, selectMusic } = useAudio();

  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: 'flex', backgroundColor: "#0f172a", height: 60, borderTopColor: "#0f172a" },
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshScore();
    }, [refreshScore])
  );

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]}>
      <SafeAreaView style={{ height: "100%" }}>
        <View style={{ paddingHorizontal: 24, paddingBottom: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <LinearGradient colors={["#3b82f6", "#1d4ed8"]} style={{ width: 56, height: 56, borderRadius: 16, justifyContent: "center", alignItems: "center", marginRight: 16 }}>
            <Ionicons name="storefront-outline" size={36} color={"white"} />
          </LinearGradient>
          <Text style={{ fontSize: 32, fontWeight: "700", letterSpacing: -1, marginBottom: 4, color: "#f1f5f9" }}>
            Shop 💵
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image source={require("../../assets/sprites/coin.png")} style={{ width: 36, height: 36 }} />
            <Text style={{ fontSize: 20, fontWeight: "700", letterSpacing: -1, marginBottom: 4, color: "#f1f5f9" }}> {totalScore}</Text>
          </View>
        </View>

        <ScrollView>
          <View style={{ margin: 10 }}>
            <LinearGradient colors={["#1e293b", "#334155"]} style={{ borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 }}>
              <Text style={{ fontSize: 28, fontWeight: "500", letterSpacing: -1, color: "#f1f5f9" }}>Bird Skin 🐦</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
                {skins.map((skin) => {
                  const isSelected = skin.selected;
                  const isAvailable = skin.available;
                  const gradientColors = isSelected
                    ? ["#22c55e", "#15803d"] as const
                    : 
                    skin.gradient;

                  return (
                    <TouchableOpacity
                      key={skin.id}
                      onPress={async () => {
                        if (!isAvailable && totalScore >= skin.cost) {
                          await buySkin(skin.id);
                          await refreshScore();
                        } else if (isAvailable) {
                          await selectSkin(skin.id);
                        }
                      }}
                      style={{
                        width: 100,
                        height: 100,
                        marginVertical: 10,
                        borderRadius: 16,
                      }}
                    >
                      <LinearGradient colors={gradientColors} style={{ flex: 1, borderRadius: 16, justifyContent: "center", alignItems: "center" }}>
                        <Image source={birdImages[skin.id]} style={{ width: 51, height: 36 }} />
                        <Text style={{ fontSize: 18, fontWeight: "500", letterSpacing: -1, marginTop: 6, color: "#f1f5f9" }}>
                          {`${skin.name}`}
                        </Text>
                        <Text style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4 }}>
                          {isSelected
                            ? "Selected"
                            : isAvailable
                            ? "Select"
                            : `${skin.cost}💰`}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </LinearGradient>
          </View>
          <View style={{ margin: 10 }}>
            <LinearGradient colors={["#1e293b", "#334155"]} style={{ borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 }}>
              <Text style={{ fontSize: 28, fontWeight: "500", letterSpacing: -1, color: "#f1f5f9" }}>Pipe Skin 🧱</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
                {pipes.map((pipe) => {
                  const isSelected = pipe.selected;
                  const isAvailable = pipe.available;
                  const gradientColors = isSelected
                    ? ["#22c55e", "#15803d"] as const
                    : 
                    pipe.gradient;

                  return (
                    <TouchableOpacity
                      key={pipe.id}
                      onPress={async () => {
                        if (!isAvailable && totalScore >= pipe.cost) {
                          await buyPipe(pipe.id);
                          await refreshScore();
                        } else if (isAvailable) {
                          await selectPipe(pipe.id);
                        }
                      }}
                      style={{
                        width: 100,
                        height: 100,
                        marginVertical: 10,
                        borderRadius: 16,
                      }}
                    >
                      <LinearGradient colors={gradientColors} style={{ flex: 1, borderRadius: 16, justifyContent: "center", alignItems: "center" }}>
                        <Image source={pipeImages[pipe.id][0]} style={{ width: 51, height: 36 }} />
                        <Text style={{ fontSize: 18, fontWeight: "500", letterSpacing: -1, marginTop: 6, color: "#f1f5f9" }}>
                          {`${pipe.name}`}
                        </Text>
                        <Text style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4 }}>
                          {isSelected
                            ? "Selected"
                            : isAvailable
                            ? "Select"
                            : `${pipe.cost}💰`}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </LinearGradient>
          </View>
          <View style={{ margin: 10 }}>
            <LinearGradient colors={["#1e293b", "#334155"]} style={{ borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 }}>
              <Text style={{ fontSize: 28, fontWeight: "500", letterSpacing: -1, color: "#f1f5f9" }}>Background 🖼️</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
                {bgs.map((bg) => {
                  const isSelected = bg.selected;
                  const isAvailable = bg.available;
                  const gradientColors = isSelected
                    ? ["#22c55e", "#15803d"] as const
                    : 
                    bg.gradient;

                  return (
                    <TouchableOpacity
                      key={bg.id}
                      onPress={async () => {
                        if (!isAvailable && totalScore >= bg.cost) {
                          await buyBg(bg.id);
                          await refreshScore();
                        } else if (isAvailable) {
                          await selectBg(bg.id);
                        }
                      }}
                      style={{
                        width: 100,
                        height: 100,
                        marginVertical: 10,
                        borderRadius: 16,
                      }}
                    >
                      <LinearGradient colors={gradientColors} style={{ flex: 1, borderRadius: 16, justifyContent: "center", alignItems: "center" }}>
                        <Image source={bgImages[bg.id]} style={{ width: 51, height: 36 }} />
                        <Text style={{ fontSize: 18, fontWeight: "500", letterSpacing: -1, marginTop: 6, color: "#f1f5f9" }}>
                          {`${bg.name}`}
                        </Text>
                        <Text style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4 }}>
                          {isSelected
                            ? "Selected"
                            : isAvailable
                            ? "Select"
                            : `${bg.cost}💰`}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </LinearGradient>
          </View>
          <View style={{ margin: 10 }}>
            <LinearGradient colors={["#1e293b", "#334155"]} style={{ borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16 }}>
              <Text style={{ fontSize: 28, fontWeight: "500", letterSpacing: -1, color: "#f1f5f9" }}>Music 🎵</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
                {musics.map((music) => {
                  const isSelected = music.selected;
                  const isAvailable = music.available;
                  const gradientColors = isSelected
                    ? ["#22c55e", "#15803d"] as const
                    : 
                    music.gradient;

                  return (
                    <TouchableOpacity
                      key={music.id}
                      onPress={async () => {
                        if (!isAvailable && totalScore >= music.cost) {
                          await buyMusic(music.id);
                          await refreshScore();
                        } else if (isAvailable) {
                          await selectMusic(music.id);
                        }
                      }}
                      style={{
                        width: 100,
                        height: 100,
                        marginVertical: 10,
                        borderRadius: 16,
                      }}
                    >
                      <LinearGradient colors={gradientColors} style={{ flex: 1, borderRadius: 16, justifyContent: "center", alignItems: "center" }}>
                        <Image source={musicImages[music.id]} style={{ width: 51, height: 36 }} />
                        <Text style={{ fontSize: 18, fontWeight: "500", letterSpacing: -1, marginTop: 6, color: "#f1f5f9" }}>
                          {`${music.name}`}
                        </Text>
                        <Text style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4 }}>
                          {isSelected
                            ? "Selected"
                            : isAvailable
                            ? "Select"
                            : `${music.cost}💰`}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default Index;