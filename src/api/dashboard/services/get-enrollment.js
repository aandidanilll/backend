import { supabase } from "../../../config/supabase.js";

export const getEnrollmentDetail = async (userId, enrollmentId) => {
  // 1. Cek Enrollment
  const { data: enrollment, error: enrollError } = await supabase
    .from("enrollments")
    .select(`id, course_id, user_id, courses ( name )`)
    .eq("id", enrollmentId)
    .eq("user_id", userId)
    .single();

  if (enrollError) throw enrollError;
  if (!enrollment) return null;

  // 2. Ambil Tutorial & Status
  const { data: tutorials, error: tutError } = await supabase
    .from("tutorials")
    .select(`id, title, order, tutorial_progress ( status )`)
    .eq("course_id", enrollment.course_id)
    .eq("tutorial_progress.enrollment_id", enrollmentId)
    .order("order", { ascending: true });

  if (tutError) throw tutError;

  // 3. Hitung Progress via RPC
  const { data: progressData, error: rpcError } = await supabase.rpc(
    "get_course_progress",
    { p_enrollment_id: enrollmentId }
  );
  if (rpcError) throw rpcError;

  return {
    enrollment_id: enrollment.id,
    course_name: enrollment.courses.name,
    progress_percent: progressData,
    tutorials: tutorials.map((t) => ({
      tutorial_id: t.id,
      title: t.title,
      order: t.order,
      status:
        t.tutorial_progress.length > 0
          ? t.tutorial_progress[0].status
          : "not_started",
    })),
  };
};
