import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Notifications from "expo-notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, View } from "react-native";
import { router, type Href } from "expo-router";

import { careerApi, isApiConfigured } from "@/src/api/client";
import type {
  SchoolReportAnalysis,
  SchoolReportAsset,
} from "@/src/api/contracts";
import {
  ActionButton,
  AppText,
  Card,
  InlineRow,
  Screen,
  SectionTitle,
  usePalette,
} from "@/src/components/Ui";
import {
  learningStage,
  translate,
  type Language,
} from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";
import type { ThemeMode } from "@/src/theme";
import { supabase } from "@/src/lib/supabase";

const languages: { code: Language; label: string }[] = [
  { code: "fr", label: "FR" },
  { code: "en", label: "EN" },
  { code: "ar", label: "AR" },
];

export default function ProfileScreen() {
  const language = usePreferences((state) => state.language);
  const theme = usePreferences((state) => state.theme);
  const setLanguage = usePreferences((state) => state.setLanguage);
  const setTheme = usePreferences((state) => state.setTheme);
  const palette = usePalette();
  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: careerApi.getDashboard,
  });
  const [reportAsset, setReportAsset] = useState<SchoolReportAsset | null>(null);
  const [reportAnalysis, setReportAnalysis] =
    useState<SchoolReportAnalysis | null>(null);
  const [reportNotice, setReportNotice] = useState("");
  const [notificationNotice, setNotificationNotice] = useState("");

  const uploadReport = useMutation({
    mutationFn: careerApi.uploadSchoolReport,
    onSuccess: (analysis) => {
      setReportAnalysis(analysis);
      setReportNotice(translate(language, "uploadSuccess"));
    },
    onError: (reason) => {
      setReportNotice(
        reason instanceof Error ? reason.message : translate(language, "error"),
      );
    },
  });

  const selectDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        if (file.size && file.size > 5 * 1024 * 1024) {
          setReportNotice(translate(language, "fileTooLarge"));
          return;
        }
        setReportAsset({
          uri: file.uri,
          name: file.name,
          mimeType: file.mimeType ?? "application/pdf",
        });
        setReportAnalysis(null);
        setReportNotice("");
      }
    } catch (reason) {
      setReportNotice(
        reason instanceof Error ? reason.message : translate(language, "error"),
      );
    }
  };

  const sendReport = () => {
    if (!reportAsset) {
      setReportNotice(translate(language, "selectReport"));
      return;
    }
    if (!isApiConfigured()) {
      setReportNotice(translate(language, "pendingUpload"));
      return;
    }
    uploadReport.mutate(reportAsset);
  };

  const enableNotifications = async () => {
    if (Platform.OS === "web") {
      setNotificationNotice(translate(language, "notificationPermissionHint"));
      return;
    }
    try {
      const current = await Notifications.getPermissionsAsync();
      const permission =
        current.granted || current.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
          ? current
          : await Notifications.requestPermissionsAsync();
      setNotificationNotice(
        permission.granted
          ? translate(language, "notificationPermissionHint")
          : translate(language, "notificationDenied"),
      );
    } catch (reason) {
      setNotificationNotice(
        reason instanceof Error ? reason.message : translate(language, "error"),
      );
    }
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    router.replace("/sign-in" as Href);
  };

  const activeTheme: ThemeMode = theme;
  const isDemo = dashboard.data?.source === "demo";

  return (
    <Screen language={language}>
      <View style={styles.heading}>
        <AppText language={language} style={styles.title}>
          {translate(language, "profileTitle")}
        </AppText>
      </View>

      <Card style={styles.identity}>
        <View style={[styles.avatar, { backgroundColor: palette.accent }]}>
          <AppText language={language} style={styles.avatarText}>
            {dashboard.data?.data.user.firstName.slice(0, 1) ?? "W"}
          </AppText>
        </View>
        <View style={styles.identityText}>
          <AppText language={language} style={styles.identityName}>
            {dashboard.data?.data.user.firstName ?? "WIJHA"}
          </AppText>
          <AppText language={language} style={{ color: palette.muted }}>
            {translate(language, "studentProfile")}
          </AppText>
        </View>
        <Feather color={palette.muted} name="chevron-right" size={18} />
      </Card>

      {isDemo && (
        <AppText language={language} style={[styles.note, { color: palette.muted }]}>
          {translate(language, "demoMode")}
        </AppText>
      )}

      <SectionTitle language={language}>
        {translate(language, "schoolResults")}
      </SectionTitle>
      <Card>
        <AppText language={language} style={[styles.note, { color: palette.muted }]}>
          {translate(language, "schoolResultsHint")}
        </AppText>
        <AppText language={language} style={styles.fileName}>
          {reportAsset?.name ?? translate(language, "selectReport")}
        </AppText>
        <View style={styles.buttonGroup}>
          <ActionButton onPress={() => void selectDocument()} variant="secondary">
            {translate(language, "choosePdf")}
          </ActionButton>
          <ActionButton
            disabled={uploadReport.isPending}
            onPress={sendReport}
          >
            {uploadReport.isPending
              ? translate(language, "loading")
              : translate(language, "uploadReport")}
          </ActionButton>
        </View>
        {reportNotice ? (
          <AppText language={language} style={[styles.note, { color: palette.orange }]}>
            {reportNotice}
          </AppText>
        ) : null}
        {reportAnalysis ? (
          <View style={styles.analysis}>
            <AppText language={language} style={styles.preferenceTitle}>
              {translate(language, "reviewExtractedNotes")}
            </AppText>
            {Object.entries(reportAnalysis.notes).map(([subject, grade]) => (
              <View key={subject} style={styles.analysisRow}>
                <AppText language={language} style={styles.analysisSubject}>
                  {subject}
                </AppText>
                <AppText language={language} style={styles.analysisGrade}>
                  {grade}/20
                </AppText>
              </View>
            ))}
          </View>
        ) : null}
      </Card>

      <SectionTitle language={language}>
        {translate(language, "preferences")}
      </SectionTitle>
      <Card>
        <AppText language={language} style={styles.preferenceTitle}>
          {translate(language, "language")}
        </AppText>
        <InlineRow language={language} style={styles.choiceRow}>
          {languages.map((option) => {
            const selected = language === option.code;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                key={option.code}
                onPress={() => setLanguage(option.code)}
                style={[
                  styles.choice,
                  {
                    borderColor: selected ? palette.text : palette.border,
                    backgroundColor: selected ? palette.soft : palette.surface,
                  },
                ]}
              >
                <AppText language={language} style={styles.choiceText}>
                  {option.label}
                </AppText>
              </Pressable>
            );
          })}
        </InlineRow>

        <AppText language={language} style={styles.preferenceTitle}>
          {translate(language, "theme")}
        </AppText>
        <InlineRow language={language} style={styles.choiceRow}>
          {(["light", "dark"] as const).map((option) => {
            const selected = activeTheme === option;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                key={option}
                onPress={() => setTheme(option)}
                style={[
                  styles.choice,
                  {
                    borderColor: selected ? palette.text : palette.border,
                    backgroundColor: selected ? palette.soft : palette.surface,
                  },
                ]}
              >
                <AppText language={language} style={styles.choiceText}>
                  {translate(language, option)}
                </AppText>
              </Pressable>
            );
          })}
        </InlineRow>
      </Card>

      <SectionTitle language={language}>
        {translate(language, "notificationPermissions")}
      </SectionTitle>
      <Card>
        <AppText language={language} style={[styles.note, { color: palette.muted }]}>
          {translate(language, "notificationPermissionHint")}
        </AppText>
        <ActionButton onPress={() => void enableNotifications()} variant="secondary">
          {translate(language, "enableReminders")}
        </ActionButton>
        {notificationNotice ? (
          <AppText language={language} style={{ color: palette.muted }}>
            {notificationNotice}
          </AppText>
        ) : null}
      </Card>

      <ActionButton onPress={() => void signOut()} variant="secondary">
        {language === "ar" ? "تسجيل الخروج" : language === "fr" ? "Se déconnecter" : "Sign out"}
      </ActionButton>

      <View style={styles.brandFooter}>
        <Image
          accessibilityLabel="WIJHA"
          resizeMode="contain"
          source={require("../../assets/images/wijha-logo.jpg")}
          style={styles.logo}
        />
        <AppText language={language} style={[styles.note, { color: palette.muted }]}>
          {dashboard.data
            ? `${translate(language, "learningStage")}: ${learningStage(
                dashboard.data.data.user.age,
                language,
              )}`
            : translate(language, "loading")}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    height: 48,
    width: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "800",
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  identityName: {
    fontSize: 16,
    fontWeight: "700",
  },
  note: {
    fontSize: 13,
    lineHeight: 20,
  },
  fileName: {
    fontSize: 13,
    fontWeight: "700",
  },
  buttonGroup: {
    gap: 8,
  },
  analysis: {
    gap: 9,
    paddingTop: 8,
  },
  analysisRow: {
    minHeight: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#Dfe5e9",
  },
  analysisSubject: {
    flex: 1,
  },
  analysisGrade: {
    fontWeight: "700",
  },
  preferenceTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  choiceRow: {
    marginBottom: 8,
  },
  choice: {
    flex: 1,
    minHeight: 42,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  choiceText: {
    fontSize: 13,
    fontWeight: "700",
  },
  brandFooter: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  logo: {
    width: 108,
    height: 46,
  },
});
