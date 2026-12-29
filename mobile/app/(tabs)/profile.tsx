import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Notifications from "expo-notifications";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Image, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { router, type Href } from "expo-router";

import { careerApi, isApiConfigured } from "@/src/api/client";
import type {
  ReviewGrade,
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
  const queryClient = useQueryClient();
  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: careerApi.getDashboard,
  });
  const [reportAsset, setReportAsset] = useState<SchoolReportAsset | null>(null);
  // Grades extracted from the report, shown for review before saving.
  const [review, setReview] = useState<ReviewGrade[] | null>(null);
  const [replaced, setReplaced] = useState<Set<string>>(new Set());
  const [reportNotice, setReportNotice] = useState("");
  const [notificationNotice, setNotificationNotice] = useState("");

  const uploadReport = useMutation({
    mutationFn: careerApi.uploadSchoolReport,
    onSuccess: (analysis) => {
      setReview(
        Object.entries(analysis.notes).map(([subject, grade]) => ({
          subject,
          grade,
          maxGrade: analysis.maxGrade || 20,
        })),
      );
      setReplaced(
        new Set(analysis.existingSubjects.map((s) => s.toLowerCase())),
      );
      setReportNotice("");
    },
    onError: (reason) => {
      setReportNotice(
        reason instanceof Error ? reason.message : translate(language, "error"),
      );
    },
  });

  const confirmReport = useMutation({
    mutationFn: careerApi.confirmSchoolReport,
    onSuccess: async () => {
      setReview(null);
      setReplaced(new Set());
      setReportAsset(null);
      setReportNotice(translate(language, "reviewSaved"));
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (reason) => {
      setReportNotice(
        reason instanceof Error ? reason.message : translate(language, "error"),
      );
    },
  });

  const updateRow = (index: number, patch: Partial<ReviewGrade>) => {
    setReview((rows) =>
      rows
        ? rows.map((row, i) => (i === index ? { ...row, ...patch } : row))
        : rows,
    );
  };

  const removeRow = (index: number) => {
    setReview((rows) => (rows ? rows.filter((_, i) => i !== index) : rows));
  };

  const addRow = () => {
    setReview((rows) => [...(rows ?? []), { subject: "", grade: 0, maxGrade: 20 }]);
  };

  const cancelReview = () => {
    setReview(null);
    setReplaced(new Set());
    setReportNotice("");
  };

  const confirmReview = () => {
    const cleaned = (review ?? []).map((r) => ({
      subject: r.subject.trim(),
      grade: Number(r.grade),
      maxGrade: Number(r.maxGrade),
    }));
    const invalid = cleaned.some(
      (r) =>
        !r.subject ||
        !(r.maxGrade > 0) ||
        Number.isNaN(r.grade) ||
        r.grade < 0 ||
        r.grade > r.maxGrade,
    );
    if (cleaned.length === 0 || invalid) {
      setReportNotice(translate(language, "reviewInvalid"));
      return;
    }
    setReportNotice("");
    confirmReport.mutate(cleaned);
  };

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
        setReview(null);
        setReplaced(new Set());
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
    queryClient.clear();
    router.replace("/sign-in" as Href);
  };

  const activeTheme: ThemeMode = theme;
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
            {dashboard.data?.user.firstName.slice(0, 1) ?? "W"}
          </AppText>
        </View>
        <View style={styles.identityText}>
          <AppText language={language} style={styles.identityName}>
            {dashboard.data?.user.firstName ?? "WIJHA"}
          </AppText>
          <AppText language={language} style={{ color: palette.muted }}>
            {translate(language, "studentProfile")}
          </AppText>
        </View>
        <Feather color={palette.muted} name="chevron-right" size={18} />
      </Card>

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
        {!review ? (
          <View style={styles.buttonGroup}>
            <ActionButton onPress={() => void selectDocument()} variant="secondary">
              {translate(language, "choosePdf")}
            </ActionButton>
            <ActionButton disabled={uploadReport.isPending} onPress={sendReport}>
              {uploadReport.isPending
                ? translate(language, "loading")
                : translate(language, "analyzeReport")}
            </ActionButton>
          </View>
        ) : null}
        {reportNotice ? (
          <AppText language={language} style={[styles.note, { color: palette.orange }]}>
            {reportNotice}
          </AppText>
        ) : null}
        {review ? (
          <View style={styles.analysis}>
            <AppText language={language} style={styles.preferenceTitle}>
              {translate(language, "reviewTitle")}
            </AppText>
            <AppText language={language} style={[styles.note, { color: palette.muted }]}>
              {translate(language, "reviewHint")}
            </AppText>
            {review.map((row, index) => {
              const willReplace = replaced.has(row.subject.trim().toLowerCase());
              const inputStyle = [
                styles.reviewInput,
                {
                  color: palette.text,
                  borderColor: palette.border,
                  textAlign: (language === "ar" ? "right" : "left") as "right" | "left",
                },
              ];
              return (
                <View key={index} style={styles.reviewRow}>
                  <View style={styles.reviewSubjectCol}>
                    <TextInput
                      onChangeText={(text) => updateRow(index, { subject: text })}
                      placeholder={translate(language, "reviewSubject")}
                      placeholderTextColor={palette.muted}
                      style={inputStyle}
                      value={row.subject}
                    />
                    {willReplace ? (
                      <AppText language={language} style={[styles.replaceBadge, { color: palette.orange }]}>
                        {translate(language, "reviewReplace")}
                      </AppText>
                    ) : null}
                  </View>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(text) => updateRow(index, { grade: Number(text) || 0 })}
                    style={[inputStyle, styles.reviewNum]}
                    value={String(row.grade)}
                  />
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(text) => updateRow(index, { maxGrade: Number(text) || 0 })}
                    style={[inputStyle, styles.reviewNum]}
                    value={String(row.maxGrade)}
                  />
                  <Pressable
                    accessibilityLabel={translate(language, "reviewRemove")}
                    onPress={() => removeRow(index)}
                    style={styles.reviewRemove}
                  >
                    <Feather color={palette.orange} name="x" size={18} />
                  </Pressable>
                </View>
              );
            })}
            <ActionButton onPress={addRow} variant="secondary">
              {translate(language, "reviewAdd")}
            </ActionButton>
            <View style={styles.buttonGroup}>
              <ActionButton
                disabled={confirmReport.isPending}
                onPress={cancelReview}
                variant="secondary"
              >
                {translate(language, "reviewCancel")}
              </ActionButton>
              <ActionButton
                disabled={confirmReport.isPending || review.length === 0}
                onPress={confirmReview}
              >
                {confirmReport.isPending
                  ? translate(language, "loading")
                  : translate(language, "reviewConfirm")}
              </ActionButton>
            </View>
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
                dashboard.data.user.age,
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
    gap: 10,
    paddingTop: 8,
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  reviewSubjectCol: {
    flex: 1,
    gap: 4,
  },
  reviewInput: {
    minHeight: 40,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 14,
  },
  reviewNum: {
    width: 58,
    flexGrow: 0,
  },
  reviewRemove: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  replaceBadge: {
    fontSize: 11,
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
