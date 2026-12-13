const Department = require("../models/Department.js");
const Branch = require("../models/Branch.js");
const Employee = require("../models/Employee.js");
const mongoose = require("mongoose");

const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find()
      .populate("head", "employeeId firstName lastName")
      .sort({ name: 1 });

    return res.json({ departments });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch departments",
    });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, code, description } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Department name is required",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      code,
      description,
    });

    return res.status(201).json({
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "Department already exists"
          : "Unable to create department",
    });
  }
};

const updateDepartment = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid department ID" });
    }

    const { name, code, description, isActive, head } = req.body;

    if (head) {
      if (!mongoose.isValidObjectId(head)) {
        return res.status(400).json({ message: "Invalid department head ID" });
      }

      const activeHead = await Employee.findOne({
        _id: head,
        status: "Active",
      }).select("_id");

      if (!activeHead) {
        return res.status(400).json({ message: "Invalid department head" });
      }
    }

    const department = await Department.findByIdAndUpdate(
      req.params.id,
      {
        name,
        code,
        description,
        isActive,
        head: head || null,
      },
      { new: true, runValidators: true },
    ).populate("head", "employeeId firstName lastName");

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    return res.json({
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "Department already exists"
          : "Unable to update department",
    });
  }
};

const getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({ isActive: true }).sort({ name: 1 });
    return res.json({ branches });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch branches",
    });
  }
};

const createBranch = async (req, res) => {
  try {
    const { name, branchCode, address, city, state, pinCode } = req.body;
    const requiredTextFields = [name, branchCode, address, city, state];

    if (
      requiredTextFields.some(
        (value) => typeof value !== "string" || !value.trim(),
      ) ||
      typeof pinCode !== "string" ||
      !/^\d{6}$/.test(pinCode)
    ) {
      return res.status(400).json({
        message: "Please provide valid branch details and a 6-digit PIN code",
      });
    }

    const branch = await Branch.create({
      name: name.trim(),
      branchCode: branchCode.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode,
    });

    return res.status(201).json({
      message: "Branch created successfully",
      branch,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "Branch code already exists"
          : "Unable to create branch",
    });
  }
};

const getOrganizationEmployees = async (req, res) => {
  try {
    const employees = await Employee.find({ status: "Active" })
      .select(
        "employeeId firstName lastName designation department branch reportingManager",
      )
      .populate("department", "name")
      .populate("branch", "name city state")
      .populate("reportingManager", "employeeId firstName lastName")
      .sort({ firstName: 1 });

    return res.json({ employees });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch employees",
    });
  }
};

const updateEmployeeOrganization = async (req, res) => {
  try {
    const { department, branch, reportingManager } = req.body;

    if (!mongoose.isValidObjectId(req.params.employeeId)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await Employee.findById(req.params.employeeId);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found",
      });
    }

    if (department !== undefined) {
      if (!mongoose.isValidObjectId(department)) {
        return res.status(400).json({ message: "Invalid department" });
      }

      const validDepartment = await Department.findOne({
        _id: department,
        isActive: true,
      });

      if (!validDepartment) {
        return res.status(400).json({
          message: "Invalid department",
        });
      }
    }

    if (branch) {
      if (!mongoose.isValidObjectId(branch)) {
        return res.status(400).json({ message: "Invalid branch" });
      }

      const validBranch = await Branch.findOne({
        _id: branch,
        isActive: true,
      });

      if (!validBranch) {
        return res.status(400).json({
          message: "Invalid branch",
        });
      }
    }

    if (reportingManager) {
      if (!mongoose.isValidObjectId(reportingManager)) {
        return res.status(400).json({ message: "Invalid reporting manager" });
      }

      if (String(reportingManager).toLowerCase() === String(employee._id).toLowerCase()) {
        return res.status(400).json({
          message: "An employee cannot report to themselves",
        });
      }

      const manager = await Employee.findOne({
        _id: reportingManager,
        status: "Active",
      });

      if (!manager) {
        return res.status(400).json({
          message: "Invalid reporting manager",
        });
      }
    }

    if (department !== undefined) {
      employee.department = department;
    }

    if (branch !== undefined) {
      employee.branch = branch || null;
    }

    if (reportingManager !== undefined) {
      employee.reportingManager = reportingManager || null;
    }

    await employee.save();

    const updated = await Employee.findById(employee._id)
      .populate("department", "name")
      .populate("branch", "name city state")
      .populate("reportingManager", "employeeId firstName lastName");

    return res.json({
      message: "Employee organization updated successfully",
      employee: updated,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update employee organization",
    });
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  getBranches,
  createBranch,
  getOrganizationEmployees,
  updateEmployeeOrganization,
};
