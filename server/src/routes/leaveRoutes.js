const express = require("express");
const {
  applyLeave,
  getLeaves,
  reviewLeave,
} = require("../controllers/leaveController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.post("/", applyLeave);

router.get(
  "/",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getLeaves,
);

router.patch(
  "/:id/review",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  reviewLeave,
);

module.exports = router;
