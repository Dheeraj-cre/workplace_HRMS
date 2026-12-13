const express = require("express");
const {
  createJob,
  getJobs,
  updateJob,
  createApplication,
  getApplications,
  updateApplication,
  downloadCandidateResume,
} = require("../controllers/recruitmentController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");
const resumeUpload = require("../middleware/resumeUpload.js");

const router = express.Router();

router.post("/applications", resumeUpload.single("resume"), createApplication);

router.use(protect);

router.get(
  "/applications/:id/resume",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  downloadCandidateResume,
);

router.post(
  "/jobs",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  createJob,
);

router.get(
  "/jobs",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getJobs,
);

router.put(
  "/jobs/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  updateJob,
);

router.get(
  "/applications",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getApplications,
);

router.patch(
  "/applications/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  updateApplication,
);

module.exports = router;
