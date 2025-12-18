// Import spesifik dari masing-masing file service
import { getDashboardOverview } from "./services/get-dashboard.js";
import { getActivitySummary } from "./services/get-activity.js";
import { getRecommendations } from "./services/get-recommendations.js";
import { getEnrollmentDetail } from "./services/get-enrollment.js";

// GET /api/dashboard
export const getMyDashboardController = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getDashboardOverview(userId);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/dashboard/activity-summary
export const getActivitySummaryController = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getActivitySummary(userId);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/dashboard/recommendations
export const getRecommendationsController = async (req, res) => {
  try {
    const userId = req.user.id;
    const data = await getRecommendations(userId);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/dashboard/:enrollmentId
export const getEnrollmentDetailsController = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const userId = req.user.id;

    const data = await getEnrollmentDetail(userId, enrollmentId);

    if (!data) {
      return res
        .status(404)
        .json({ error: "Enrollment not found or you do not have access." });
    }

    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
