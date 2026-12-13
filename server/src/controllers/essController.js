
const mongoose = require("mongoose");

const Employee = require("../models/Employee.js");
const Attendance = require("../models/Attendance.js");
const Leave = require("../models/Leave.js");
const Payroll = require("../models/Payroll.js");
const Goal = require("../models/Goal.js");

// Find the employee connected to the logged-in user
const getLoggedInEmployee = async (req) => {
  if (!req.user?.email) return null;

  return Employee.findOne({
    email: req.user.email.toLowerCase().trim(),
    status: "Active",
  });
};

// GET MY PROFILE
const getMyProfile = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({
        message: "No active employee profile is linked to this account.",
      });
    }

    const profile = await Employee.findById(employee._id)
      .populate("department", "name")
      .populate("branch", "name city state")
      .populate("reportingManager", "firstName lastName email");

    res.json({ employee: profile });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch employee profile",
      error: error.message,
    });
  }
};

// GET MY ATTENDANCE
const getMyAttendance = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const { from, to, status } = req.query;
    const filter = { employee: employee._id };

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }

    if (status) filter.status = status;

    const attendance = await Attendance.find(filter).sort({ date: -1 });

    res.json({ attendance });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch attendance",
      error: error.message,
    });
  }
};

// EMPLOYEE CHECK-IN
const myCheckIn = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const existing = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (existing?.checkIn) {
      return res.status(409).json({
        message: "You have already checked in today",
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { employee: employee._id, date: today },
      {
        $set: {
          checkIn: new Date(),
          status: "Present",
        },
        $setOnInsert: {
          employee: employee._id,
          date: today,
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      message: "Check-in successful",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-in failed",
      error: error.message,
    });
  }
};

// EMPLOYEE CHECK-OUT
const myCheckOut = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const attendance = await Attendance.findOne({
      employee: employee._id,
      date: today,
    });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({
        message: "Please check in before checking out",
      });
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        message: "You have already checked out today",
      });
    }

    const checkOut = new Date();
    const totalHours =
      (checkOut.getTime() - new Date(attendance.checkIn).getTime()) /
      (1000 * 60 * 60);

    attendance.checkOut = checkOut;
    attendance.totalHours = Number(totalHours.toFixed(2));

    await attendance.save();

    res.json({
      message: "Check-out successful",
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      message: "Check-out failed",
      error: error.message,
    });
  }
};

// GET MY LEAVE REQUESTS
const getMyLeaves = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const leaves = await Leave.find({
      employee: employee._id,
    })
      .populate("reviewedBy", "name email")
      .sort({ appliedAt: -1 });

    res.json({ leaves });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch leave requests",
      error: error.message,
    });
  }
};

// APPLY FOR LEAVE
const applyMyLeave = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const { leaveType, startDate, endDate, reason } = req.body;

    const allowedTypes = ["Casual", "Sick", "Earned", "Unpaid"];

    if (
      !allowedTypes.includes(leaveType) ||
      !startDate ||
      !endDate ||
      !reason?.trim()
    ) {
      return res.status(400).json({
        message: "Valid leave type, dates and reason are required",
      });
    }

    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T00:00:00.000Z`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end < start
    ) {
      return res.status(400).json({
        message: "Please provide valid leave dates",
      });
    }

    const overlappingLeave = await Leave.findOne({
      employee: employee._id,
      status: { $in: ["Pending", "Approved"] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlappingLeave) {
      return res.status(409).json({
        message: "You already have a pending or approved leave for these dates",
      });
    }

    const totalDays =
      Math.round((end.getTime() - start.getTime()) / 86400000) + 1;

    const leave = await Leave.create({
      employee: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason: reason.trim(),
      status: "Pending",
    });

    res.status(201).json({
      message: "Leave application submitted successfully",
      leave,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to apply for leave",
      error: error.message,
    });
  }
};

// GET MY PAYROLL RECORDS
const getMyPayroll = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const payroll = await Payroll.find({
      employee: employee._id,
      status: { $in: ["Approved", "Paid"] },
    }).sort({ year: -1, month: -1 });

    res.json({ payroll });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch payroll records",
      error: error.message,
    });
  }
};

// GET MY PERFORMANCE GOALS
const getMyGoals = async (req, res) => {
  try {
    const employee = await getLoggedInEmployee(req);

    if (!employee) {
      return res.status(404).json({ message: "Employee profile not found" });
    }

    const goals = await Goal.find({
      employee: employee._id,
    })
      .populate("assignedBy", "name email")
      .sort({ dueDate: 1 });

    res.json({ goals });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch performance goals",
      error: error.message,
    });
  }
};

// EXPORT CONTROLLERS
module.exports = {
  getMyProfile,
  getMyAttendance,
  myCheckIn,
  myCheckOut,
  getMyLeaves,
  applyMyLeave,
  getMyPayroll,
  getMyGoals,
};
