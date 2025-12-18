import { Router } from "express";
import {
  getMyDashboardController,
  getEnrollmentDetailsController,
  getRecommendationsController,
  getActivitySummaryController,
} from "./dashboard.controller.js";
import { requireAuth } from "../../middleware/auth.middleware.js";

const router = Router();

// Endpoint untuk dashboard utama
// GET /api/dashboard
router.get("/", requireAuth, getMyDashboardController);

// Endpoint untuk rekomendasi kursus
// GET /api/dashboard/recommendations
router.get("/recommendations", requireAuth, getRecommendationsController);

// Endpoint untuk Activity Summary (Kartu Grafik & Statistik)
// GET /api/dashboard/activity-summary
router.get("/activity-summary", requireAuth, getActivitySummaryController);

// Endpoint untuk detail satu course
// GET /api/dashboard/uuid-enrollment-abc
router.get("/:enrollmentId", requireAuth, getEnrollmentDetailsController);

export default router;
