import { supabase } from "../../../config/supabase.js";

export const getRecommendations = async (userId) => {
  const { data: enrollments, error: enrollError } = await supabase
    .from("enrollments")
    .select(
      `
      id, 
      course_id, 
      courses (
        id, 
        name, 
        learning_paths ( name ),
        course_levels ( level_name )
      )
    `
    )
    .eq("user_id", userId);

  if (enrollError) throw enrollError;

  const recommendations = await Promise.all(
    enrollments.map(async (enroll) => {
      const { data: completedTuts } = await supabase
        .from("tutorial_progress")
        .select("tutorial_id")
        .eq("enrollment_id", enroll.id)
        .eq("status", "completed");

      const completedIds = completedTuts.map((t) => t.tutorial_id);

      let query = supabase
        .from("tutorials")
        .select('id, title, "order"')
        .eq("course_id", enroll.course_id)
        .order("order", { ascending: true })
        .limit(1);

      if (completedIds.length > 0) {
        query = query.not("id", "in", `(${completedIds.join(",")})`);
      }

      const { data: nextTutorial, error: tutError } = await query.single();

      if (tutError || !nextTutorial) return null;

      const levelName = enroll.courses.course_levels?.level_name || "Unknown";

      return {
        learning_path: enroll.courses.learning_paths.name,
        course_name: enroll.courses.name,
        level: levelName,
        enrollment_id: enroll.id,
        next_step: {
          tutorial_id: nextTutorial.id,
          title: nextTutorial.title,
          order: nextTutorial.order,
        },
      };
    })
  );

  return recommendations.filter((r) => r !== null);
};
