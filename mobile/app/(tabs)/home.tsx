import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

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
import { WijhaLoader } from "@/src/components/WijhaLoader";

export default function HomeScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [chartSize, setChartSize] = useState({ width: 0, height: 118 });
  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: careerApi.getDashboard,
  });

  if (dashboard.isPending) {
    return (
      <Screen language={language} contentContainerStyle={styles.centered}>
        <WijhaLoader size={82} />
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
  const careerMatch = data.careers[0]?.match ?? 0;
  const averageTrend = [12.4, 13.2, 13.1, 14.2, 14.8, data.average];
  const classTrend = [12, 12.7, 12.9, 13.2, 13.4, 13.4];
  const chartMonths =
    language === "fr"
      ? ["Sept.", "Nov.", "Janv.", "Mars", "Avr.", "Juin"]
      : language === "ar"
        ? ["شتنبر", "نونبر", "يناير", "مارس", "أبريل", "يونيو"]
        : ["Sep", "Nov", "Jan", "Mar", "Apr", "Jun"];
  const pointList = (values: number[]) =>
    values.map((value, index) => ({
      x: 8 + ((chartSize.width - 16) * index) / (values.length - 1),
      y: chartSize.height - 8 - ((value - 10) / 10) * (chartSize.height - 20),
    }));
  const lineSegments = (values: number[], color: string) => {
    const points = pointList(values);
    return points.slice(0, -1).map((point, index) => {
      const next = points[index + 1];
      const width = Math.hypot(next.x - point.x, next.y - point.y);
      return (
        <View
          key={`${color}-${index}`}
          style={[
            styles.chartLine,
            {
              backgroundColor: color,
              left: (point.x + next.x - width) / 2,
              top: (point.y + next.y) / 2,
              width,
              transform: [
                { rotate: `${Math.atan2(next.y - point.y, next.x - point.x)}rad` },
              ],
            },
          ]}
        />
      );
    });
  };
  return (
    <Screen language={language}>
      <View style={styles.welcome}>
        <View style={styles.welcomeCopy}>
          <AppText language={language} style={styles.name}>
            {translate(language, "hello")}, {data.user.firstName}
          </AppText>
          <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
            {language === "fr"
              ? "Voici l’évolution de ton parcours et les pistes qui te correspondent."
              : language === "ar"
                ? "إليك تطور مسارك وبعض المسارات التي قد تناسبك."
                : "Here is your progress and a few paths that may fit you."}
          </AppText>
        </View>
      </View>

      <View style={styles.stats}>
        <Card style={styles.statCard}>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {translate(language, "average")}
          </AppText>
          <AppText language={language} style={styles.statValue}>
            {data.average}/20
          </AppText>
          <View style={[styles.statTrack, { backgroundColor: palette.soft }]}>
            <View style={[styles.statFill, { width: `${data.average * 5}%`, backgroundColor: palette.text }]} />
          </View>
        </Card>
        <Card style={styles.statCard}>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {translate(language, "careers")}
          </AppText>
          <AppText language={language} style={styles.statValue}>
            {data.discoveredCareers}
          </AppText>
          <AppText language={language} style={[styles.statFoot, { color: palette.muted }]}>
            4 {language === "fr" ? "favoris" : language === "ar" ? "في المفضلة" : "favorites"}
          </AppText>
        </Card>
        <Card style={styles.statCard}>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {language === "fr" ? "Meilleure compatibilité" : language === "ar" ? "أفضل توافق" : "Best match"}
          </AppText>
          <AppText language={language} style={styles.statValue}>
            {careerMatch}%
          </AppText>
          <AppText language={language} style={[styles.statFoot, { color: palette.muted }]} numberOfLines={1}>
            {data.careers[0] ? data.careers[0].title : "—"}
          </AppText>
        </Card>
        <Card style={styles.statCard}>
          <AppText language={language} style={[styles.statLabel, { color: palette.muted }]}>
            {translate(language, "goals")}
          </AppText>
          <AppText language={language} style={styles.statValue}>
            5 / 8
          </AppText>
          <AppText language={language} style={[styles.statFoot, { color: palette.muted }]}>
            {language === "fr" ? "atteints" : language === "ar" ? "مكتملة" : "completed"}
          </AppText>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle language={language}>
          {language === "fr" ? "Moyenne sur l’année" : language === "ar" ? "المعدل خلال السنة" : "Average over the year"}
        </SectionTitle>
        <Card>
          <View
            accessibilityLabel={language === "fr" ? "Évolution de la moyenne et de la classe" : language === "ar" ? "تطور المعدل ومعدل القسم" : "Average compared with class"}
            accessibilityRole="image"
            onLayout={(event) => {
              const { width, height } = event.nativeEvent.layout;
              if (width !== chartSize.width || height !== chartSize.height) {
                setChartSize({ width, height });
              }
            }}
            style={styles.chart}
          >
            {[0, 1, 2].map((line) => (
              <View
                key={line}
                style={[
                  styles.chartGridline,
                  { top: `${line * 42}%`, backgroundColor: palette.border },
                ]}
              />
            ))}
            {lineSegments(classTrend, palette.orange)}
            {lineSegments(averageTrend, palette.text)}
            {pointList(averageTrend).map((point, index) => (
              <View
                key={`student-${index}`}
                style={[
                  styles.chartPoint,
                  {
                    left: point.x - 4,
                    top: point.y - 4,
                    backgroundColor: palette.accent,
                    borderColor: palette.text,
                  },
                ]}
              />
            ))}
          </View>
          <View style={styles.chartLabels}>
            {chartMonths.map((month) => (
              <AppText key={month} language={language} style={[styles.chartLabel, { color: palette.muted }]}>
                {month}
              </AppText>
            ))}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: palette.text }]} />
              <AppText language={language} style={[styles.legendText, { color: palette.muted }]}>
                {language === "fr" ? "Toi" : language === "ar" ? "أنت" : "You"}
              </AppText>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: palette.orange }]} />
              <AppText language={language} style={[styles.legendText, { color: palette.muted }]}>
                {language === "fr" ? "Classe" : language === "ar" ? "القسم" : "Class"}
              </AppText>
            </View>
          </View>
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
          {data.subjects.slice(0, 4).map((subject) => (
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
      {source === "demo" ? (
        <AppText language={language} style={[styles.demoNote, { color: palette.muted }]}>
          {language === "fr" ? "Données de démonstration." : language === "ar" ? "بيانات تجريبية." : "Demo data."}
        </AppText>
      ) : null}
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
    paddingVertical: 8,
  },
  welcomeCopy: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
  },
  supportingText: {
    fontSize: 12,
    lineHeight: 18,
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 95,
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 5,
    padding: 14,
  },
  statValue: {
    fontSize: 23,
    lineHeight: 27,
    fontWeight: "900",
  },
  statLabel: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "600",
  },
  statFoot: {
    fontSize: 9,
    lineHeight: 12,
  },
  statTrack: {
    width: "100%",
    height: 4,
    overflow: "hidden",
    borderRadius: 9,
  },
  progressTrack: {
    height: 9,
    overflow: "hidden",
    borderRadius: 999,
  },
  statFill: {
    height: "100%",
    borderRadius: 9,
  },
  chart: {
    position: "relative",
    height: 118,
    overflow: "hidden",
  },
  chartGridline: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  chartLine: {
    position: "absolute",
    height: 2,
    transformOrigin: "center",
  },
  chartPoint: {
    position: "absolute",
    width: 8,
    height: 8,
    borderWidth: 1,
    borderRadius: 4,
  },
  chartLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  chartLabel: {
    fontSize: 9,
  },
  legend: {
    flexDirection: "row",
    gap: 14,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 9,
  },
  demoNote: {
    fontSize: 10,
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
