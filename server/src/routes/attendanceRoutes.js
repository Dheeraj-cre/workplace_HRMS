const express = require("express");
const {
  checkIn,
  checkOut,
  getAttendance,
} = require("../controllers/attendanceController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.post("/check-in", checkIn);
router.post("/check-out", checkOut);

router.get(
  "/",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getAttendance,
);

module.exports = router;
