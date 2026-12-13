
const express = require("express");
const router = express.Router();

const {
  getMyProfile,
  getMyAttendance,
  myCheckIn,
  myCheckOut,
  getMyLeaves,
  applyMyLeave,
  getMyPayroll,
  getMyGoals,
} = require("../controllers/essController.js");

const { protect } = require("../middleware/authMiddleware.js");

router.use(protect);

router.get("/me", getMyProfile);

router.get("/attendance", getMyAttendance);
router.post("/attendance/check-in", myCheckIn);
router.post("/attendance/check-out", myCheckOut);

router.get("/leaves", getMyLeaves);
router.post("/leaves", applyMyLeave);

router.get("/payroll", getMyPayroll);
router.get("/goals", getMyGoals);

module.exports = router;
