const express = require("express");
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  getBranches,
  createBranch,
  getOrganizationEmployees,
  updateEmployeeOrganization,
} = require("../controllers/organizationController.js");
const { protect, authorize } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.use(protect);

router.get(
  "/departments",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getDepartments,
);

router.post(
  "/departments",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  createDepartment,
);

router.put(
  "/departments/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  updateDepartment,
);

router.get(
  "/branches",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getBranches,
);

router.post(
  "/branches",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  createBranch,
);

router.get(
  "/employees",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getOrganizationEmployees,
);

router.patch(
  "/employees/:employeeId/assignment",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  updateEmployeeOrganization,
);

module.exports = router;
