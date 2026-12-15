import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Card, Screen, usePalette } from "@/src/components/Ui";
import { translate } from "@/src/i18n";
import { usePreferences } from "@/src/state/preferences";

const activities = [
  {
    id: "bridge",
    title: {
      fr: "Construis un pont en papier",
      en: "Build a paper bridge",
      ar: "اصنع جسراً من الورق",
    },
    detail: {
      fr: "Teste trois formes de pliage et observe laquelle supporte le plus de pièces.",
      en: "Test three folding shapes and see which one can hold the most coins.",
      ar: "جرّب ثلاث طرق للطي ولاحظ أيها يحمل أكبر عدد من القطع.",
    },
    category: { fr: "Ingénierie", en: "Engineering", ar: "الهندسة" },
    duration: { fr: "15 min", en: "15 min", ar: "15 دقيقة" },
  },
  {
    id: "interview",
    title: {
      fr: "Découvre un métier près de toi",
      en: "Discover a job near you",
      ar: "اكتشف مهنة قريبة منك",
    },
    detail: {
      fr: "Demande à une personne de confiance ce qui lui plaît dans son travail.",
      en: "Ask someone you trust what they enjoy about their work.",
      ar: "اسأل شخصاً تثق به عما يحب في عمله.",
    },
    category: { fr: "Découverte", en: "Discovery", ar: "اكتشاف" },
    duration: { fr: "10 min", en: "10 min", ar: "10 دقائق" },
  },
  {
    id: "nature",
    title: {
      fr: "Observe la nature autour de toi",
      en: "Observe nature around you",
      ar: "راقب الطبيعة من حولك",
    },
    detail: {
      fr: "Note trois détails que tu n’avais jamais remarqués et imagine comment les étudier.",
      en: "Write down three details you have never noticed and think how to study them.",
      ar: "دوّن ثلاثة تفاصيل لم تلاحظها من قبل وفكر كيف يمكن دراستها.",
    },
    category: { fr: "Sciences", en: "Science", ar: "العلوم" },
    duration: { fr: "10 min", en: "10 min", ar: "10 دقائق" },
  },
];

export default function ActivitiesScreen() {
  const language = usePreferences((state) => state.language);
  const palette = usePalette();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <Screen language={language}>
      <View style={styles.heading}>
        <AppText language={language} style={styles.title}>
          {translate(language, "activitiesTitle")}
        </AppText>
        <AppText language={language} style={[styles.subtitle, { color: palette.muted }]}>
          {translate(language, "activitiesHint")}
        </AppText>
      </View>
      {activities.map((activity) => {
        const isOpen = expanded === activity.id;
        return (
          <Card key={activity.id}>
            <View style={styles.top}>
              <View style={[styles.icon, { backgroundColor: palette.soft }]}>
                <Feather color={palette.text} name="compass" size={19} />
              </View>
              <AppText language={language} style={[styles.duration, { color: palette.muted }]}>
                {activity.duration[language]}
              </AppText>
            </View>
            <AppText language={language} style={styles.activityTitle}>
              {activity.title[language]}
            </AppText>
            <AppText language={language} style={[styles.category, { color: palette.orange }]}>
              {activity.category[language]}
            </AppText>
            {isOpen && (
              <AppText language={language} style={[styles.detail, { color: palette.muted }]}>
                {activity.detail[language]}
              </AppText>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setExpanded(isOpen ? null : activity.id)}
              style={styles.action}
            >
              <AppText language={language} style={[styles.actionText, { color: palette.text }]}>
                {translate(language, "tryActivity")}
              </AppText>
              <Feather
                color={palette.text}
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={17}
              />
            </Pressable>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: 6,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  duration: {
    fontSize: 12,
    fontWeight: "600",
  },
  activityTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  category: {
    fontSize: 12,
    fontWeight: "700",
  },
  detail: {
    fontSize: 14,
    lineHeight: 21,
  },
  action: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  actionText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
