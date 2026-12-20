import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform } from "react-native";

import { isRtl, translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import { themes } from "@/src/theme";

type TabIconName =
  | "home"
  | "compass"
  | "check-circle"
  | "message-circle"
  | "user";

const tabs: {
  name: string;
  key: "home" | "explore" | "goals" | "assistant" | "profile";
  icon: TabIconName;
}[] = [
  { name: "home", key: "home", icon: "home" },
  { name: "explore", key: "explore", icon: "compass" },
  { name: "goals", key: "goals", icon: "check-circle" },
  { name: "assistant", key: "assistant", icon: "message-circle" },
  { name: "profile", key: "profile", icon: "user" },
];

export default function TabLayout() {
  const language = usePreferences((state) => state.language);
  const palette = themes[usePreferences((state) => state.theme)];

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.text,
        tabBarInactiveTintColor: palette.muted,
        tabBarStyle: {
          height: Platform.OS === "ios" ? 82 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 24 : 8,
          backgroundColor: palette.tab,
          borderTopColor: palette.border,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
        },
      }}
    >
      {(isRtl(language) ? [...tabs].reverse() : tabs).map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: translate(language, tab.key),
            tabBarIcon: ({ color, size }) => (
              <Feather color={String(color)} name={tab.icon} size={size} />
            ),
          }}
        />
      ))}
      <Tabs.Screen name="activities" options={{ href: null }} />
    </Tabs>
  );
}
