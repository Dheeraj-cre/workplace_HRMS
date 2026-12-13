
const Leave = require("../models/Leave.js");
const Employee = require("../models/Employee.js");
const User = require("../models/User.js");
const mongoose = require("mongoose");
const createNotification = require("../utils/createNotification.js");

const leaveTypes = ["Casual", "Sick", "Earned", "Unpaid"];
const reviewRoles = ["SUPER_ADMIN", "HR_ADMIN", "MANAGER"];

function calculateLeaveDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const difference = end.getTime() - start.getTime();

  return Math.floor(difference / (1000 * 60 * 60 * 24)) + 1;
}

// Notify HR/Admin users when an employee applies for leave.
async function notifyLeaveReviewers(employee, leave) {
  try {
    const reviewers = await User.find({
      role: { $in: ["SUPER_ADMIN", "HR_ADMIN"] },
    }).select("_id");

    await Promise.all(
      reviewers.map((user) =>
        createNotification({
          recipient: user._id,
          title: "New Leave Application",
          message: `${employee.firstName} ${employee.lastName} has applied for ${leave.leaveType} leave.`,
          type: "LEAVE",
          link: "/leaves",
        })
      )
    );
  } catch (error) {
    console.error("Leave reviewer notification error:", error.message);
  }
}

// Notify the employee after HR approves or rejects leave.
async function notifyEmployeeLeaveReview(employee, leave) {
  try {
    if (!employee?.email) return;

    const employeeUser = await User.findOne({
      email: employee.email.trim().toLowerCase(),
      role: "EMPLOYEE",
    }).select("_id");

    if (!employeeUser) return;

    await createNotification({
      recipient: employeeUser._id,
      title: `Leave ${leave.status}`,
      message: `Your ${leave.leaveType} leave request has been ${leave.status.toLowerCase()}.`,
      type: "LEAVE",
      link: "/ess/leaves",
    });
  } catch (error) {
    console.error("Employee leave notification error:", error.message);
  }
}

async function resolveApplicantEmployee(req, res, employeeId) {
  if (req.user?.role === "EMPLOYEE") {
    if (!req.user.email) {
      res.status(403).json({
        message: "Employee account is not linked to an email",
      });
      return null;
    }

    const employee = await Employee.findOne({
      email: req.user.email.toLowerCase(),
      status: "Active",
    });

    if (!employee) {
      res.status(404).json({
        message: "Active employee not found",
      });
      return null;
    }

    if (employeeId && employee._id.toString() !== String(employeeId)) {
      res.status(403).json({
        message: "Employees may only apply for their own leave",
      });
      return null;
    }

    return employee;
  }

  if (!reviewRoles.includes(req.user?.role)) {
    res.status(403).json({ message: "Access denied" });
    return null;
  }

  if (!mongoose.isValidObjectId(employeeId)) {
    res.status(400).json({
      message: "A valid employee ID is required",
    });
    return null;
  }

  const employee = await Employee.findOne({
    _id: employeeId,
    status: "Active",
  });

  if (!employee) {
    res.status(404).json({
      message: "Active employee not found",
    });
    return null;
  }

  return employee;
}

// Apply for leave
const applyLeave = async (req, res) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;

    if (
      !leaveType ||
      !startDate ||
      !endDate ||
      typeof reason !== "string" ||
      !reason.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (!leaveTypes.includes(leaveType)) {
      return res.status(400).json({
        message: "Invalid leave type",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return res.status(400).json({
        message: "Please provide valid leave dates",
      });
    }

    const employee = await resolveApplicantEmployee(req, res, employeeId);
    if (!employee) return;

    const overlappingLeave = await Leave.findOne({
      employee: employee._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlappingLeave) {
      return res.status(409).json({
        message: "An overlapping leave request already exists",
      });
    }

    const totalDays = calculateLeaveDays(start, end);

    const leave = await Leave.create({
      employee: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason: reason.trim(),
    });

    // Send notification to HR/Admin.
    await notifyLeaveReviewers(employee, leave);

    return res.status(201).json({
      message: "Leave application submitted successfully",
      leave,
    });
  } catch (error) {
    console.error("Apply leave error:", error);

    return res.status(500).json({
      message: "Unable to apply for leave",
    });
  }
};

// Get leave applications
const getLeaves = async (req, res) => {
  try {
    const { status, employeeId } = req.query;
    const filter = {};

    if (req.user?.role === "EMPLOYEE") {
      if (!req.user.email) {
        return res.status(403).json({
          message: "Employee account is not linked to an email",
        });
      }

      const employee = await Employee.findOne({
        email: req.user.email.toLowerCase(),
      }).select("_id");

      if (!employee) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      filter.employee = employee._id;
    } else if (reviewRoles.includes(req.user?.role)) {
      if (employeeId) {
        if (!mongoose.isValidObjectId(employeeId)) {
          return res.status(400).json({
            message: "Invalid employee ID",
          });
        }

        filter.employee = employeeId;
      }
    } else {
      return res.status(403).json({ message: "Access denied" });
    }

    if (status) {
      if (!["Pending", "Approved", "Rejected", "Cancelled"].includes(status)) {
        return res.status(400).json({
          message: "Invalid leave status",
        });
      }

      filter.status = status;
    }

    const leaves = await Leave.find(filter)
      .populate("employee", "employeeId firstName lastName department")
      .populate("reviewedBy", "name email")
      .sort({ appliedAt: -1 });

    return res.json({
      leaves,
      total: leaves.length,
    });
  } catch (error) {
    console.error("Get leaves error:", error);

    return res.status(500).json({
      message: "Unable to fetch leave applications",
    });
  }
};

// Approve or reject leave
const reviewLeave = async (req, res) => {
  try {
    if (!reviewRoles.includes(req.user?.role)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const { status, reviewRemarks = "" } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Approved or Rejected",
      });
    }

    if (typeof reviewRemarks !== "string") {
      return res.status(400).json({
        message: "Review remarks must be text",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid leave application ID",
      });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({
        message: "Leave application not found",
      });
    }

    if (leave.status !== "Pending") {
      return res.status(400).json({
        message: "Only pending applications can be reviewed",
      });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    leave.reviewRemarks = reviewRemarks.trim();

    await leave.save();

    // Find employee and notify their login account.
    const employee = await Employee.findById(leave.employee);

    if (employee) {
      await notifyEmployeeLeaveReview(employee, leave);
    }

    return res.json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    console.error("Review leave error:", error);

    return res.status(500).json({
      message: "Unable to review leave",
    });
  }
};

module.exports = {
  applyLeave,
  getLeaves,
  reviewLeave,
};
