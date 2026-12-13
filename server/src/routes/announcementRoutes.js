
const express = require("express");
const router = express.Router();

const {
  createAnnouncement,
  getAllAnnouncements,
  getPublishedAnnouncements,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
} = require("../controllers/announcementController.js");

const { protect, authorize } = require("../middleware/authMiddleware.js");

router.use(protect);

// Employee and logged-in users can see published announcements
router.get(
  "/published",
  getPublishedAnnouncements
);

// Only Admin / HR can manage announcements
router.use(authorize("SUPER_ADMIN", "HR_ADMIN"));

router.get("/", getAllAnnouncements);
router.post("/", createAnnouncement);
router.put("/:id", updateAnnouncement);
router.patch("/:id/publish", publishAnnouncement);
router.patch("/:id/archive", archiveAnnouncement);

module.exports = router;
