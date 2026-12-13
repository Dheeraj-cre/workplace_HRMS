
const Employee = require("../models/Employee.js");
const Department = require("../models/Department.js");
const User = require("../models/User.js");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const generateEmployeeId = async () => {
  const lastEmployee = await Employee.findOne()
    .sort({ createdAt: -1 })
    .select("employeeId");

  let nextNumber = 1;

  if (lastEmployee?.employeeId) {
    const lastNumber = Number(
      lastEmployee.employeeId.replace("EMP", "")
    );
    nextNumber = lastNumber + 1;
  }

  return `EMP${String(nextNumber).padStart(3, "0")}`;
};

// Create Employee
const createEmployee = async (req, res) => {
  try {
    const department = await Department.findById(req.body.department);

    if (!department || !department.isActive) {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive department",
      });
    }

    const email = req.body.email.toLowerCase().trim();

    const existingEmployee = await Employee.findOne({ email });

    if (existingEmployee) {
      return res.status(409).json({
        success: false,
        message: "Employee email already exists",
      });
    }

    const employeeId = await generateEmployeeId();

    const employee = await Employee.create({
      ...req.body,
      email,
      employeeId,
    });

    const populatedEmployee = await Employee.findById(
      employee._id
    ).populate("department", "name");

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      employee: populatedEmployee,
    });
  } catch (error) {
    console.error("Create employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create employee",
    });
  }
};

// Get Employees
const getEmployees = async (req, res) => {
  try {
    const {
      search = "",
      department,
      status,
      page = 1,
      limit = 10,
    } = req.query;

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search) {
      const safeSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { firstName: { $regex: safeSearch, $options: "i" } },
        { lastName: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
        { employeeId: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (department) {
      filter.department = department;
    }

    if (status) {
      filter.status = status;
    }

    const total = await Employee.countDocuments(filter);

    const employees = await Employee.find(filter)
      .populate("department", "name")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
      employees,
    });
  } catch (error) {
    console.error("Get employees error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
    });
  }
};

// Get Employee By ID
const getEmployeeById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findById(
      req.params.id
    ).populate("department", "name");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    console.error("Get employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee",
    });
  }
};

// Update Employee
const updateEmployee = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    if (req.body.department) {
      const department = await Department.findOne({
        _id: req.body.department,
        isActive: true,
      });

      if (!department) {
        return res.status(400).json({
          success: false,
          message: "Invalid department",
        });
      }
    }

    const updates = { ...req.body };

    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();

      const duplicate = await Employee.findOne({
        email: updates.email,
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Email already in use",
        });
      }
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("department", "name");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    console.error("Update employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update employee",
    });
  }
};

// Deactivate Employee
const deleteEmployee = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { status: "Inactive" },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
    });
  } catch (error) {
    console.error("Deactivate employee error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to deactivate employee",
    });
  }
};

// Create Employee Login Account
const createEmployeeLogin = async (req, res) => {
  try {
    const { initialPassword } = req.body;

    if (
      typeof initialPassword !== "string" ||
      initialPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (Buffer.byteLength(initialPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must not exceed 72 bytes",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (employee.status !== "Active") {
      return res.status(400).json({
        success: false,
        message: "Cannot create login for an inactive employee",
      });
    }

    const email = employee.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "A login account already exists for this email",
      });
    }

    const hashedPassword = await bcrypt.hash(initialPassword, 12);

    const user = await User.create({
      name: `${employee.firstName} ${employee.lastName}`,
      email,
      password: hashedPassword,
      role: "EMPLOYEE",
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Employee login account created successfully",
      account: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Create employee login error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A login account already exists for this email",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create employee login account",
    });
  }
};

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  createEmployeeLogin,
};
