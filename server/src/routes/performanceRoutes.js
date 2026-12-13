const express = require("express");
const {
  createGoal,
  getGoals,
  updateGoal,
  createReview,
  getReviews,
  submitReview,
} = require("../controllers/performanceController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.post(
  "/goals",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  createGoal,
);

router.get(
  "/goals",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getGoals,
);

router.patch(
  "/goals/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  updateGoal,
);

router.post(
  "/reviews",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  createReview,
);

router.get(
  "/reviews",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getReviews,
);

router.patch(
  "/reviews/:id/submit",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  submitReview
);

module.exports = router;
