const Attendance = require("../models/Attendance.js");
const Employee = require("../models/Employee.js");
const mongoose = require("mongoose");

const attendanceManagerRoles = ["SUPER_ADMIN", "HR_ADMIN", "MANAGER"];

function getToday() {
  const now = new Date();

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(now);
}

async function findRequestedEmployee(req, res) {
  const requestedEmployeeId = req.body?.employeeId;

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

    if (
      requestedEmployeeId &&
      employee._id.toString() !== String(requestedEmployeeId)
    ) {
      res.status(403).json({
        message: "Employees may only manage their own attendance",
      });
      return null;
    }

    return employee;
  }

  if (!attendanceManagerRoles.includes(req.user?.role)) {
    res.status(403).json({
      message: "Access denied",
    });
    return null;
  }

  if (!mongoose.isValidObjectId(requestedEmployeeId)) {
    res.status(400).json({
      message: "A valid employee ID is required",
    });
    return null;
  }

  const employee = await Employee.findOne({
    _id: requestedEmployeeId,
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

const checkIn = async (req, res) => {
  try {
    const employee = await findRequestedEmployee(req, res);
    if (!employee) return;

    const date = getToday();
    const existing = await Attendance.findOne({
      employee: employee._id,
      date,
    });

    if (existing?.checkIn) {
      return res.status(400).json({
        message: "Employee has already checked in today",
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { employee: employee._id, date },
      {
        $set: {
          checkIn: new Date(),
          status: "Present",
        },
      },
      { new: true, upsert: true, runValidators: true },
    );

    return res.status(201).json({
      message: "Check-in successful",
      attendance,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "Attendance already exists"
          : "Unable to check in",
    });
  }
};

const checkOut = async (req, res) => {
  try {
    const employee = await findRequestedEmployee(req, res);
    if (!employee) return;

    const date = getToday();
    const attendance = await Attendance.findOne({
      employee: employee._id,
      date,
    });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({
        message: "Please check in first",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        message: "Employee has already checked out",
      });
    }

    const checkOutTime = new Date();
    const totalHours =
      (checkOutTime - attendance.checkIn) / (1000 * 60 * 60);

    attendance.checkOut = checkOutTime;
    attendance.totalHours = Number(totalHours.toFixed(2));

    await attendance.save();

    return res.json({
      message: "Check-out successful",
      attendance,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to check out",
    });
  }
};

const getAttendance = async (req, res) => {
  try {
    const { date, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    const employeeRoles = ["SUPER_ADMIN", "HR_ADMIN", "MANAGER"];

    if (req.user?.role === "EMPLOYEE") {
      const employee = await Employee.findOne({
        email: req.user.email.toLowerCase(),
      }).select("_id");

      if (!employee) {
        return res.status(404).json({
          message: "Employee not found",
        });
      }

      filter.employee = employee._id;
    } else if (!employeeRoles.includes(req.user?.role)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    if (date) filter.date = date;
    if (status) filter.status = status;

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));

    const records = await Attendance.find(filter)
      .populate("employee", "employeeId firstName lastName department")
      .sort({ date: -1, createdAt: -1 })
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber)
      .lean();

    const total = await Attendance.countDocuments(filter);

    return res.json({
      records,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch attendance",
    });
  }
};

module.exports = { checkIn, checkOut, getAttendance };
