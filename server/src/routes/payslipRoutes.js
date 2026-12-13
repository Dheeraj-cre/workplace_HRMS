const express = require("express");
const { downloadPayslip } = require("../controllers/payslipController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.get(
  "/:payrollId/download",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  downloadPayslip,
);

module.exports = router;
