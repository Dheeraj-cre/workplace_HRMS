const Employee = require("../models/Employee.js");
const SalaryStructure = require("../models/SalaryStructure.js");
const Payroll = require("../models/Payroll.js");
const mongoose = require("mongoose");

const payrollStatuses = ["Draft", "Approved", "Paid"];

const saveSalaryStructure = async (req, res) => {
  try {
    const {
      employeeId,
      basicSalary,
      hra = 0,
      allowances = 0,
      otherDeductions = 0,
      effectiveFrom,
    } = req.body;

    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({ message: "A valid employee ID is required" });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      status: "Active",
    });

    if (!employee) {
      return res.status(404).json({
        message: "Active employee not found",
      });
    }

    const values = [basicSalary, hra, allowances, otherDeductions];
    const invalidAmount = values.some(
      (value) =>
        value === "" ||
        value === null ||
        typeof value === "boolean" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0,
    );
    const effectiveDate = new Date(effectiveFrom);

    if (
      invalidAmount ||
      Number(basicSalary) <= 0 ||
      !effectiveFrom ||
      Number.isNaN(effectiveDate.getTime())
    ) {
      return res.status(400).json({
        message: "Please provide valid salary details",
      });
    }

    const structure = await SalaryStructure.findOneAndUpdate(
      { employee: employeeId },
      {
        employee: employeeId,
        basicSalary: Number(basicSalary),
        hra: Number(hra),
        allowances: Number(allowances),
        otherDeductions: Number(otherDeductions),
        effectiveFrom: effectiveDate,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      message: "Salary structure saved successfully",
      structure,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to save salary structure",
    });
  }
};

const generatePayroll = async (req, res) => {
  try {
    const { employeeId, month, year } = req.body;
    const monthNumber = Number(month);
    const yearNumber = Number(year);

    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({ message: "A valid employee ID is required" });
    }

    if (
      !Number.isInteger(monthNumber) ||
      monthNumber < 1 ||
      monthNumber > 12 ||
      !Number.isInteger(yearNumber) ||
      yearNumber < 2000 ||
      yearNumber > 2100
    ) {
      return res.status(400).json({
        message: "Invalid payroll month or year",
      });
    }

    const employee = await Employee.findOne({
      _id: employeeId,
      status: "Active",
    });

    if (!employee) {
      return res.status(404).json({
        message: "Active employee not found",
      });
    }

    const effectiveMonth = new Date(yearNumber, monthNumber - 1, 1);
    const structure = await SalaryStructure.findOne({
      employee: employeeId,
      effectiveFrom: { $lte: effectiveMonth },
    }).sort({ effectiveFrom: -1 });

    if (!structure) {
      return res.status(404).json({
        message: "Salary structure not found for this month",
      });
    }

    const existingPayroll = await Payroll.findOne({
      employee: employeeId,
      month: monthNumber,
      year: yearNumber,
    });

    if (existingPayroll && existingPayroll.status !== "Draft") {
      return res.status(409).json({
        message: "Approved or paid payroll cannot be regenerated",
      });
    }

    const basicSalary = structure.basicSalary;
    const hra = structure.hra;
    const allowances = structure.allowances;
    const otherDeductions = structure.otherDeductions;
    const grossSalary = basicSalary + hra + allowances;
    const netSalary = grossSalary - otherDeductions;

    if (netSalary < 0) {
      return res.status(400).json({
        message: "Deductions cannot exceed gross salary",
      });
    }

    const payroll = await Payroll.findOneAndUpdate(
      {
        employee: employeeId,
        month: monthNumber,
        year: yearNumber,
      },
      {
        employee: employeeId,
        month: monthNumber,
        year: yearNumber,
        basicSalary,
        hra,
        allowances,
        grossSalary,
        otherDeductions,
        netSalary,
        status: "Draft",
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(201).json({
      message: "Payroll generated successfully",
      payroll,
    });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "Payroll already exists or is being generated"
          : "Unable to generate payroll",
    });
  }
};

const getPayroll = async (req, res) => {
  try {
    const { month, year, employeeId } = req.query;
    const filter = {};

    if (month) {
      const monthNumber = Number(month);
      if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
        return res.status(400).json({ message: "Invalid payroll month" });
      }
      filter.month = monthNumber;
    }

    if (year) {
      const yearNumber = Number(year);
      if (!Number.isInteger(yearNumber) || yearNumber < 2000 || yearNumber > 2100) {
        return res.status(400).json({ message: "Invalid payroll year" });
      }
      filter.year = yearNumber;
    }

    if (employeeId) {
      if (!mongoose.isValidObjectId(employeeId)) {
        return res.status(400).json({ message: "Invalid employee ID" });
      }
      filter.employee = employeeId;
    }

    const records = await Payroll.find(filter)
      .populate("employee", "employeeId firstName lastName department")
      .sort({ year: -1, month: -1 });

    return res.json({
      records,
      total: records.length,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch payroll records",
    });
  }
};

const updatePayrollStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!payrollStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid payroll status",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid payroll ID" });
    }

    const payroll = await Payroll.findById(req.params.id);

    if (!payroll) {
      return res.status(404).json({
        message: "Payroll record not found",
      });
    }

    if (
      (payroll.status === "Paid" && status !== "Paid") ||
      (payroll.status === "Draft" && status === "Paid")
    ) {
      return res.status(400).json({
        message: "Invalid payroll status transition",
      });
    }

    payroll.status = status;
    await payroll.save();

    return res.json({
      message: "Payroll status updated",
      payroll,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update payroll status",
    });
  }
};

module.exports = {
  saveSalaryStructure,
  generatePayroll,
  getPayroll,
  updatePayrollStatus,
};
