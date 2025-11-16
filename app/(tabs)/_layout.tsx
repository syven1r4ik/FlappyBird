import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function RootLayout() {
  return (
  <Tabs screenOptions={{headerShown: false, tabBarStyle: {backgroundColor: "#0f172a", height: 60, borderTopColor: "#0f172a"}, tabBarActiveTintColor: "#60a5fa", tabBarInactiveTintColor: "#94a3b8"}}>
    <Tabs.Screen name="index" options={{
        title: "Play",
        tabBarIcon: ({color,size}) => (
          <Ionicons name="play-outline" size={size} color={color}></Ionicons>
        )
      }}></Tabs.Screen>
    <Tabs.Screen name="shop" options={{
        title: "Shop",
        tabBarIcon: ({color,size}) => (
          <Ionicons name="storefront-outline" size={size} color={color}></Ionicons>
        )
      }}></Tabs.Screen>
  </Tabs>
  );
}
