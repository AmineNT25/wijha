import type { PropsWithChildren, ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { isRtl, type Language } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import { themes } from "@/src/theme";

export function usePalette() {
  const mode = usePreferences((state) => state.theme);
  return themes[mode];
}

export function Screen({
  children,
  language,
  contentContainerStyle,
  ...scrollProps
}: PropsWithChildren<
  Omit<ScrollViewProps, "contentContainerStyle"> & {
    language: Language;
    contentContainerStyle?: StyleProp<ViewStyle>;
  }
>) {
  const palette = usePalette();
  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: palette.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.screenContent,
          contentContainerStyle,
          isRtl(language) && styles.rtlContent,
        ]}
        keyboardShouldPersistTaps="handled"
        {...scrollProps}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function AppText({
  children,
  language,
  style,
  ...props
}: TextProps & { language: Language; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Text
      {...props}
      style={[
        styles.text,
        { color: palette.text, writingDirection: isRtl(language) ? "rtl" : "ltr" },
        style,
      ]}
      accessibilityRole={props.accessibilityRole}
    >
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function ActionButton({
  children,
  variant = "primary",
  style,
  ...props
}: PropsWithChildren<
  Omit<PressableProps, "style"> & {
    variant?: "primary" | "secondary" | "quiet";
    style?: StyleProp<ViewStyle>;
  }
>) {
  const palette = usePalette();
  const backgroundColor =
    variant === "primary"
      ? palette.accent
      : variant === "secondary"
        ? palette.surface
        : "transparent";
  const foregroundColor =
    variant === "primary" ? palette.accentText : palette.text;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderColor: palette.border,
          opacity: pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color: foregroundColor }]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function SectionTitle({
  children,
  trailing,
  language,
}: {
  children: ReactNode;
  trailing?: ReactNode;
  language: Language;
}) {
  const rtl = isRtl(language);
  return (
    <View style={[styles.sectionTitle, rtl && styles.rowRtl]}>
      <AppText language={language} style={styles.sectionTitleText}>
        {children}
      </AppText>
      {trailing}
    </View>
  );
}

export function InlineRow({
  children,
  language,
  style,
}: PropsWithChildren<{
  language: Language;
  style?: StyleProp<ViewStyle>;
}>) {
  return (
    <View style={[styles.inlineRow, isRtl(language) && styles.rowRtl, style]}>
      {children}
    </View>
  );
}

export function makeProgressStyle(
  progress: number,
  color: string,
): ViewStyle {
  return {
    width: `${Math.min(Math.max(progress, 0), 100)}%`,
    height: "100%",
    backgroundColor: color,
    borderRadius: 999,
  };
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  screenContent: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 18,
  },
  rtlContent: {
    alignItems: "stretch",
  },
  text: {
    fontSize: 15,
    lineHeight: 23,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  button: {
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionTitle: {
    minHeight: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  sectionTitleText: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: "700",
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowRtl: {
    flexDirection: "row-reverse",
  },
});
