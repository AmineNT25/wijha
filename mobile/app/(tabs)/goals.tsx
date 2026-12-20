import { StyleSheet, View } from "react-native";

import {
  AppText,
  Card,
  makeProgressStyle,
  Screen,
  SectionTitle,
  usePalette,
} from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

const goals = [
  {
    title: {
      fr: "Terminer le questionnaire de compétences",
      en: "Complete the skills questionnaire",
      ar: "أكمل استبيان المهارات",
    },
    progress: 100,
  },
  {
    title: {
      fr: "Explorer 15 métiers",
      en: "Explore 15 careers",
      ar: "استكشف 15 مهنة",
    },
    progress: 80,
  },
  {
    title: {
      fr: "Importer les 3 bulletins",
      en: "Upload 3 school reports",
      ar: "ارفع 3 كشوف للنقط",
    },
    progress: 100,
  },
  {
    title: {
      fr: "Atteindre 16 de moyenne",
      en: "Reach an average of 16",
      ar: "حقق معدل 16",
    },
    progress: 78,
  },
  {
    title: {
      fr: "Rencontrer un conseiller d’orientation",
      en: "Meet a guidance counselor",
      ar: "قابل مستشاراً للتوجيه",
    },
    progress: 40,
  },
];

const monthlyProgress = [
  { month: { fr: "Sept.", en: "Sep", ar: "شتنبر" }, count: 1 },
  { month: { fr: "Oct.", en: "Oct", ar: "أكتوبر" }, count: 2 },
  { month: { fr: "Nov.", en: "Nov", ar: "نونبر" }, count: 1 },
  { month: { fr: "Déc.", en: "Dec", ar: "دجنبر" }, count: 1 },
];

export default function GoalsScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();

  return (
    <Screen language={language}>
      <View style={styles.heading}>
        <AppText language={language} style={styles.title}>
          {translate(language, "goals")}
        </AppText>
        <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
          {language === "fr"
            ? "5 objectifs sur 8 atteints. Continue sur cette lancée."
            : language === "ar"
              ? "أكملت 5 أهداف من أصل 8. واصل التقدم."
              : "5 of 8 goals completed. Keep up the momentum."}
        </AppText>
      </View>

      <Card style={styles.summary}>
        <AppText language={language} style={styles.summaryValue}>5 / 8</AppText>
        <AppText language={language} style={[styles.summaryLabel, { color: palette.muted }]}>
          {language === "fr"
            ? "objectifs atteints"
            : language === "ar"
              ? "أهداف مكتملة"
              : "goals completed"}
        </AppText>
        <View style={[styles.track, { backgroundColor: palette.soft }]}>
          <View style={makeProgressStyle(62.5, palette.orange)} />
        </View>
      </Card>

      <View style={styles.section}>
        <SectionTitle language={language}>
          {language === "fr"
            ? "Progression par objectif"
            : language === "ar"
              ? "التقدم حسب الهدف"
              : "Progress by goal"}
        </SectionTitle>
        <Card>
          {goals.map((goal) => (
            <View key={goal.title.en} style={styles.goal}>
              <View style={styles.goalHeading}>
                <AppText language={language} style={styles.goalTitle}>
                  {goal.title[language]}
                </AppText>
                <AppText language={language} style={styles.progressLabel}>
                  {goal.progress}%
                </AppText>
              </View>
              <View style={[styles.track, { backgroundColor: palette.soft }]}>
                <View
                  style={makeProgressStyle(
                    goal.progress,
                    goal.progress < 70 ? palette.orange : palette.text,
                  )}
                />
              </View>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle language={language}>
          {language === "fr"
            ? "Objectifs atteints par mois"
            : language === "ar"
              ? "الأهداف المكتملة حسب الشهر"
              : "Goals completed by month"}
        </SectionTitle>
        <Card style={styles.chartCard}>
          {monthlyProgress.map((item) => (
            <View key={item.month.en} style={styles.monthColumn}>
              <AppText language={language} style={styles.monthCount}>
                {item.count}
              </AppText>
              <View style={styles.barArea}>
                <View
                  style={[
                    styles.monthBar,
                    { height: `${item.count * 35}%`, backgroundColor: palette.text },
                  ]}
                />
              </View>
              <AppText language={language} style={[styles.monthLabel, { color: palette.muted }]}>
                {item.month[language]}
              </AppText>
            </View>
          ))}
        </Card>
      </View>

      <AppText language={language} style={[styles.demoNote, { color: palette.muted }]}>
        {language === "fr"
          ? "Données de démonstration."
          : language === "ar"
            ? "بيانات تجريبية."
            : "Demo data."}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 5,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  summary: {
    alignItems: "flex-start",
    gap: 6,
  },
  summaryValue: {
    fontSize: 30,
    lineHeight: 35,
    fontWeight: "900",
  },
  summaryLabel: {
    fontSize: 12,
  },
  section: {
    gap: 10,
  },
  goal: {
    gap: 8,
  },
  goalHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  goalTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: "800",
  },
  track: {
    width: "100%",
    height: 7,
    overflow: "hidden",
    borderRadius: 9,
  },
  chartCard: {
    height: 190,
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-around",
    gap: 12,
  },
  monthColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },
  monthCount: {
    fontSize: 11,
    fontWeight: "700",
  },
  barArea: {
    width: "100%",
    height: 110,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  monthBar: {
    width: 30,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
  },
  monthLabel: {
    minHeight: 20,
    fontSize: 10,
  },
  demoNote: {
    fontSize: 10,
  },
});
