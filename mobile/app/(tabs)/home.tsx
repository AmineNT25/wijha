import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { careerApi } from "@/src/api/client";
import {
  ActionButton,
  AppText,
  Card,
  Screen,
  SectionTitle,
  makeProgressStyle,
  usePalette,
} from "@/src/components/Ui";
import { CareerCard } from "@/src/components/CareerCard";
import { interestCopy, subjectCopy } from "@/src/data/careerCopy";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

export default function HomeScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: careerApi.getDashboard,
  });

  if (dashboard.isPending) {
    return (
      <Screen language={language} contentContainerStyle={styles.centered}>
        <ActivityIndicator color={palette.text} />
        <AppText language={language}>{translate(language, "loading")}</AppText>
      </Screen>
    );
  }

  if (dashboard.isError) {
    return (
      <Screen language={language} contentContainerStyle={styles.centered}>
        <AppText language={language} style={styles.error}>
          {dashboard.error.message}
        </AppText>
        <ActionButton onPress={() => void dashboard.refetch()}>
          {translate(language, "retry")}
        </ActionButton>
      </Screen>
    );
  }

  const { data, source } = dashboard.data;
  return (
    <Screen language={language}>
      <View style={styles.welcome}>
        <View style={styles.welcomeCopy}>
          <AppText language={language} style={[styles.overline, { color: palette.muted }]}>
            {translate(language, "hello")}
          </AppText>
          <AppText language={language} style={styles.name}>
            {data.user.firstName}
          </AppText>
          <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
            {translate(language, "journey")}
          </AppText>
        </View>
        <View style={[styles.avatar, { backgroundColor: palette.accent }]}>
          <AppText language={language} style={styles.avatarText}>
            {data.user.firstName.slice(0, 1).toUpperCase()}
          </AppText>
        </View>
      </View>

      {source === "demo" && (
        <Card style={[styles.demoCard, { backgroundColor: palette.soft }]}>
          <View style={styles.demoTitle}>
            <Feather color={palette.text} name="info" size={18} />
            <AppText language={language} style={styles.demoLabel}>
              {translate(language, "demoMode")}
            </AppText>
          </View>
          <AppText language={language} style={[styles.demoHint, { color: palette.muted }]}>
            {translate(language, "demoHint")}
          </AppText>
        </Card>
      )}

      <Card style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <AppText language={language} style={styles.metricLabel}>
            {translate(language, "progress")}
          </AppText>
          <AppText language={language} style={styles.progressValue}>
            {data.profileCompletion}%
          </AppText>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: palette.soft }]}>
          <View style={makeProgressStyle(data.profileCompletion, palette.accent)} />
        </View>
        <AppText language={language} style={[styles.supportingText, { color: palette.muted }]}>
          {translate(language, "suggestionsOnly")}
        </AppText>
      </Card>

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <Feather color={palette.orange} name="book-open" size={20} />
          <AppText language={language} style={styles.statValue}>
            {data.average}/20
          </AppText>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {translate(language, "average")}
          </AppText>
        </Card>
        <Card style={styles.statCard}>
          <Feather color={palette.orange} name="briefcase" size={20} />
          <AppText language={language} style={styles.statValue}>
            {data.discoveredCareers}
          </AppText>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {translate(language, "careers")}
          </AppText>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle language={language}>
          {translate(language, "interests")}
        </SectionTitle>
        <Card>
          {data.interests.slice(0, 3).map((interest) => (
            <View key={interest.name} style={styles.interest}>
              <View style={styles.interestTop}>
                <AppText language={language} style={styles.interestName}>
                  {interestCopy(interest.name, language)}
                </AppText>
                <AppText language={language} style={[styles.interestScore, { color: palette.muted }]}>
                  {interest.score}%
                </AppText>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: palette.soft }]}>
                <View style={makeProgressStyle(interest.score, palette.orange)} />
              </View>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle language={language}>
          {translate(language, "subjects")}
        </SectionTitle>
        <Card>
          {data.subjects.slice(0, 3).map((subject) => (
            <View key={subject.name} style={styles.subject}>
              <AppText language={language} style={styles.subjectName}>
                {subjectCopy(subject.name, language)}
              </AppText>
              <AppText language={language} style={styles.subjectScore}>
                {subject.score}/20
              </AppText>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle
          language={language}
          trailing={
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/explore")}
              style={styles.viewAll}
            >
              <AppText language={language} style={[styles.viewAllText, { color: palette.muted }]}>
                {translate(language, "explore")}
              </AppText>
            </Pressable>
          }
        >
          {translate(language, "careers")}
        </SectionTitle>
        <AppText language={language} style={[styles.supportingText, { color: palette.muted }]}>
          {translate(language, "suggestionsOnly")}
        </AppText>
        {data.careers.slice(0, 2).map((career) => (
          <CareerCard career={career} key={career.id} language={language} />
        ))}
        <ActionButton
          onPress={() => router.push("/assistant")}
          variant="secondary"
        >
          {translate(language, "assistant")}
        </ActionButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  welcome: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
  },
  welcomeCopy: {
    flex: 1,
    gap: 4,
  },
  overline: {
    fontSize: 13,
    fontWeight: "600",
  },
  name: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 21,
    fontWeight: "800",
  },
  demoCard: {
    paddingVertical: 14,
  },
  demoTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  demoLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
  },
  demoHint: {
    fontSize: 12,
    lineHeight: 18,
  },
  progressCard: {
    gap: 10,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressValue: {
    fontSize: 21,
    fontWeight: "800",
  },
  progressTrack: {
    height: 9,
    borderRadius: 999,
    overflow: "hidden",
  },
  supportingText: {
    fontSize: 12,
    lineHeight: 18,
  },
  stats: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minHeight: 122,
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 17,
  },
  section: {
    gap: 12,
  },
  interest: {
    gap: 7,
  },
  interestTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  interestName: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  interestScore: {
    fontSize: 12,
    fontWeight: "700",
  },
  subject: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  subjectName: {
    flex: 1,
    fontSize: 13,
  },
  subjectScore: {
    fontSize: 13,
    fontWeight: "700",
  },
  viewAll: {
    padding: 5,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: "600",
  },
  error: {
    textAlign: "center",
  },
});
