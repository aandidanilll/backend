import { supabase } from "../../../config/supabase.js";

export const getActivitySummary = async (userId) => {
  const AVG_MINUTES_PER_TUTORIAL = 15;

  // 1. Statistik Umum
  const { data: enrollments, error: enrollError } = await supabase
    .from("enrollments")
    .select(`id, exam_score, final_submission_id, courses (hours_to_study)`)
    .eq("user_id", userId);

  if (enrollError) throw enrollError;

  const totalCourses = enrollments.length;
  const totalLearningHours = enrollments.reduce(
    (sum, item) => sum + (item.courses?.hours_to_study || 0),
    0
  );
  const totalAssessments = enrollments.filter(
    (e) => e.exam_score !== null
  ).length;
  const totalSubmissions = enrollments.filter(
    (e) => e.final_submission_id !== null
  ).length;

  // 2. Aktivitas Mingguan
  const today = new Date();
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(today.getDate() - 14);

  const { data: recentProgress, error: progError } = await supabase
    .from("tutorial_progress")
    .select("completed_at, enrollment_id, enrollments(user_id)")
    .eq("status", "completed")
    .gte("completed_at", fourteenDaysAgo.toISOString())
    .eq("enrollments.user_id", userId);

  if (progError) throw progError;

  const myProgress = recentProgress.filter(
    (p) => p.enrollments && p.enrollments.user_id === userId
  );

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 7);

  let thisWeekCount = 0;
  let lastWeekCount = 0;
  const dailyActivityMap = {};

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateKey = d.toISOString().split("T")[0];
    dailyActivityMap[dateKey] = 0;
  }

  myProgress.forEach((item) => {
    const completedDate = new Date(item.completed_at);
    if (completedDate >= sevenDaysAgo) {
      thisWeekCount++;
      const dateKey = completedDate.toISOString().split("T")[0];
      if (dailyActivityMap[dateKey] !== undefined) {
        dailyActivityMap[dateKey] += AVG_MINUTES_PER_TUTORIAL;
      }
    } else {
      lastWeekCount++;
    }
  });

  const totalMinutesThisWeek = thisWeekCount * AVG_MINUTES_PER_TUTORIAL;
  const totalMinutesLastWeek = lastWeekCount * AVG_MINUTES_PER_TUTORIAL;

  let percentageChange = 0;
  if (totalMinutesLastWeek > 0) {
    percentageChange =
      ((totalMinutesThisWeek - totalMinutesLastWeek) / totalMinutesLastWeek) *
      100;
  } else if (totalMinutesThisWeek > 0) {
    percentageChange = 100;
  }

  const graphData = Object.keys(dailyActivityMap).map((date) => ({
    date,
    minutes: dailyActivityMap[date],
  }));

  return {
    summary: {
      total_courses: totalCourses,
      learning_hours: totalLearningHours,
      total_assessments: totalAssessments,
      total_submissions: totalSubmissions,
    },
    activity: {
      minutes_this_week: totalMinutesThisWeek,
      percentage_change: Math.round(percentageChange),
      is_increase: percentageChange >= 0,
      chart_data: graphData,
    },
  };
};
