import type {
  DemoCareer,
  DemoCareerRecommendation,
  DemoCohortStats,
  DemoGoal,
  DemoInterest,
  DemoSchool,
  DemoStudent,
  DemoSubjectResult,
  DemoUser,
} from "@/types/demo";

const MONTH_ORDER = [
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
];

export function computeCohortStats(params: {
  users: DemoUser[];
  schools: DemoSchool[];
  students: DemoStudent[];
  subjects: DemoSubjectResult[];
  interests: DemoInterest[];
  careers: DemoCareer[];
  recommendations: DemoCareerRecommendation[];
  goals: DemoGoal[];
}): DemoCohortStats {
  const {
    users,
    schools,
    students,
    subjects,
    interests,
    careers,
    recommendations,
    goals,
  } = params;

  const totalParents = users.filter((u) => u.role === "parent").length;
  const totalFavorites = recommendations.filter((r) => r.isFavorite).length;
  const completedGoals = goals.filter((g) => g.progress >= 100).length;

  const cohortAverage = subjects.length
    ? Math.round(
        (subjects.reduce(
          (sum, item) => sum + (item.score / (item.maxScore || 20)) * 20,
          0,
        ) /
          subjects.length) *
          100,
      ) / 100
    : 0;

  // Educational level distribution across students.
  const levelCounts = new Map<string, number>();
  for (const student of students) {
    levelCounts.set(
      student.schoolLevel,
      (levelCounts.get(student.schoolLevel) ?? 0) + 1,
    );
  }
  const educationLevelDistribution = Array.from(levelCounts.entries())
    .map(([level, count]) => ({ level, count }))
    .sort((a, b) => b.count - a.count);

  // School distribution.
  const schoolCounts = new Map<string, number>();
  for (const student of students) {
    if (!student.schoolId) continue;
    schoolCounts.set(
      student.schoolId,
      (schoolCounts.get(student.schoolId) ?? 0) + 1,
    );
  }
  const schoolDistribution = schools
    .map((school) => ({
      schoolId: school.id,
      name: school.name,
      city: school.city,
      count: schoolCounts.get(school.id) ?? 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  // Career interest distribution across all students.
  const interestBuckets = new Map<string, { sum: number; count: number }>();
  for (const item of interests) {
    const key = item.category.trim();
    const bucket = interestBuckets.get(key) ?? { sum: 0, count: 0 };
    bucket.sum += item.score;
    bucket.count += 1;
    interestBuckets.set(key, bucket);
  }
  const interestDistribution = Array.from(interestBuckets.entries())
    .map(([category, bucket]) => ({
      category,
      avgScore: Math.round(bucket.sum / bucket.count),
      count: bucket.count,
    }))
    .sort((a, b) => b.avgScore - a.avgScore);

  // Career recommendation summary.
  const careerBuckets = new Map<
    string,
    { sumMatch: number; count: number; favs: number; disc: number }
  >();
  for (const rec of recommendations) {
    const bucket = careerBuckets.get(rec.careerId) ?? {
      sumMatch: 0,
      count: 0,
      favs: 0,
      disc: 0,
    };
    bucket.sumMatch += rec.match;
    bucket.count += 1;
    if (rec.isFavorite) bucket.favs += 1;
    if (rec.isDiscovered) bucket.disc += 1;
    careerBuckets.set(rec.careerId, bucket);
  }
  const topCareers = careers
    .map((career) => {
      const b = careerBuckets.get(career.id);
      return {
        careerId: career.id,
        title: career.title,
        avgMatch: b && b.count ? Math.round(b.sumMatch / b.count) : 0,
        favoritesCount: b?.favs ?? 0,
        discoveredCount: b?.disc ?? 0,
      };
    })
    .sort((a, b) => b.avgMatch - a.avgMatch || b.favoritesCount - a.favoritesCount);

  // Completed goals grouped by month.
  const monthCounts = new Map<string, number>();
  for (const goal of goals) {
    if (goal.progress >= 100 && goal.completedMonth) {
      monthCounts.set(
        goal.completedMonth,
        (monthCounts.get(goal.completedMonth) ?? 0) + 1,
      );
    }
  }
  const monthlyCompletedGoals = Array.from(monthCounts.entries())
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => MONTH_ORDER.indexOf(a.month) - MONTH_ORDER.indexOf(b.month));

  return {
    totalUsers: users.length,
    totalStudents: students.length,
    totalParents,
    totalSchools: schools.length,
    totalCareers: careers.length,
    totalRecommendations: recommendations.length,
    totalFavorites,
    totalGoals: goals.length,
    completedGoals,
    cohortAverage,
    educationLevelDistribution,
    schoolDistribution,
    interestDistribution,
    topCareers,
    monthlyCompletedGoals,
  };
}
