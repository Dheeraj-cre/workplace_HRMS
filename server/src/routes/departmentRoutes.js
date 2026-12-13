const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware.js");
const { getDepartments } = require("../controllers/departmentController.js");

const router = express.Router();

router.get(
  "/",
  protect,
  authorize("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  getDepartments,
);

module.exports = router;
