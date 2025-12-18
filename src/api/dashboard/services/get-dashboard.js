import { supabase } from "../../../config/supabase.js";

export const getDashboardOverview = async (userId) => {
  // 1. Ambil Path & Course
  const { data: paths, error: pathError } = await supabase
    .from("learning_paths")
    .select(
      `
      id, 
      name, 
      courses (
        id, 
        name, 
        "order",
        course_levels ( level_name )
      )
    `
    )
    .order("name");

  if (pathError) throw pathError;

  // 2. Ambil Enrollment
  const { data: userEnrollments, error: enrollError } = await supabase
    .from("enrollments")
    .select("id, course_id, started_at")
    .eq("user_id", userId);

  if (enrollError) throw enrollError;

  // 3. Mapping Enrollment
  const enrollmentMap = {};
  userEnrollments.forEach((e) => {
    enrollmentMap[e.course_id] = {
      id: e.id,
      startDate: e.started_at,
    };
  });

  // 4. Susun Data
  const dashboardData = await Promise.all(
    paths.map(async (path) => {
      const coursesWithProgress = await Promise.all(
        path.courses.map(async (course) => {
          const enrollmentData = enrollmentMap[course.id];
          const enrollmentId = enrollmentData ? enrollmentData.id : null;

          let progress = 0;
          let deadlineDate = null;

          if (enrollmentId) {
            const { data: progressData, error: rpcError } = await supabase.rpc(
              "get_course_progress",
              { p_enrollment_id: enrollmentId }
            );
            if (!rpcError) progress = progressData;

            // 1. Ambil tanggal mulai
            const startDate = new Date(enrollmentData.startDate);

            // 2. Gunakan 2 karakter terakhir dari enrollmentID (Hexadecimal) sebagai "seed"
            const uniqueSeed = parseInt(enrollmentId.slice(-2), 16);

            // 3. Tentukan range hari tambahan (misal: antara 30 sampai 90 hari)
            const randomDays = (uniqueSeed % 60) + 30;

            // 4. Tambahkan hari ke tanggal mulai
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + randomDays);

            deadlineDate = endDate.toISOString().split("T")[0];
          }

          const levelName = course.course_levels?.level_name || "Unknown";

          return {
            course_id: course.id,
            course_name: course.name,
            level: levelName,
            enrollment_id: enrollmentId || null,
            progress_percent: progress,
            order: course.order,
            deadline: deadlineDate, // <--- Tanggal unik per user/course
          };
        })
      );

      const isEnrolledInPath = coursesWithProgress.some(
        (c) => c.enrollment_id !== null
      );

      if (!isEnrolledInPath) return null;

      coursesWithProgress.sort((a, b) => a.order - b.order);

      const totalProgress = coursesWithProgress.reduce(
        (sum, c) => sum + c.progress_percent,
        0
      );
      const avgPathProgress =
        coursesWithProgress.length > 0
          ? totalProgress / coursesWithProgress.length
          : 0;

      return {
        path_id: path.id,
        path_name: path.name,
        path_progress_percent: Math.round(avgPathProgress),
        courses: coursesWithProgress,
      };
    })
  );

  return dashboardData.filter((item) => item !== null);
};
