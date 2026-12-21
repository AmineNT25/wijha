import { router, type Href } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { AppText, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import { WijhaLoader } from "@/src/components/WijhaLoader";
import { supabase } from "@/src/lib/supabase";

export default function IndexRoute() {
  const language = usePreferences((state) => state.language);
  const hasHydrated = usePreferences((state) => state.hasHydrated);
  const palette = usePalette();

  useEffect(() => {
    if (!hasHydrated) return;
    void (async () => {
      if (!supabase) {
        router.replace("/sign-in" as Href);
        return;
      }
      const { data } = await supabase.auth.getSession();
      router.replace((data.session ? "/home" : "/sign-in") as Href);
    })();
  }, [hasHydrated]);

  return (
    <View style={[styles.loading, { backgroundColor: palette.background }]}>
      <WijhaLoader size={92} />
      <AppText language={language}>{translate(language, "loading")}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
});
