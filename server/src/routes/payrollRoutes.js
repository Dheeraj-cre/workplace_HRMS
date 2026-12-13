const express = require("express");
const {
  saveSalaryStructure,
  generatePayroll,
  getPayroll,
  updatePayrollStatus,
} = require("../controllers/payrollController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.get(
  "/",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getPayroll,
);

router.post(
  "/salary-structure",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  saveSalaryStructure,
);

router.post(
  "/generate",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  generatePayroll,
);

router.patch(
  "/:id/status",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  updatePayrollStatus,
);

module.exports = router;
