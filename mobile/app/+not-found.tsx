import { Link } from "expo-router";
import { StyleSheet } from "react-native";

import { AppText, Screen, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

export default function NotFoundScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();

  return (
    <Screen language={language} contentContainerStyle={styles.content}>
      <AppText language={language} style={styles.title}>
        {translate(language, "error")}
      </AppText>
      <Link href="/home">
        <AppText language={language} style={[styles.link, { color: palette.orange }]}>
          {translate(language, "home")}
        </AppText>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
  },
  link: {
    fontWeight: "700",
  },
});
