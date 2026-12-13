
const express = require("express");

const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  createEmployeeLogin,
} = require("../controllers/employeeController.js");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware.js");

const {
  validateEmployee,
} = require("../validators/employeeValidator.js");

const router = express.Router();

router.use(protect);

// Create Employee Login Account
router.post(
  "/:id/create-login",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  createEmployeeLogin
);

// Get Employees
router.get(
  "/",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getEmployees
);

// Get Single Employee
router.get(
  "/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getEmployeeById
);

// Create Employee
router.post(
  "/",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  validateEmployee,
  createEmployee
);

// Update Employee
router.put(
  "/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  validateEmployee,
  updateEmployee
);

// Deactivate Employee
router.delete(
  "/:id",
  authorize("SUPER_ADMIN", "HR_ADMIN"),
  deleteEmployee
);

module.exports = router;
