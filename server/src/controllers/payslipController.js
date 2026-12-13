const PDFDocument = require("pdfkit");
const mongoose = require("mongoose");
const Payroll = require("../models/Payroll.js");

const safeFilePart = (value) =>
  String(value || "employee").replace(/[^a-zA-Z0-9_-]/g, "_");

const downloadPayslip = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.payrollId)) {
      return res.status(400).json({ message: "Invalid payroll record ID" });
    }

    const payroll = await Payroll.findById(req.params.payrollId).populate({
      path: "employee",
      select: "employeeId firstName lastName email designation department",
      populate: {
        path: "department",
        select: "name",
      },
    });

    if (!payroll) {
      return res.status(404).json({
        message: "Payroll record not found",
      });
    }

    if (payroll.status !== "Approved" && payroll.status !== "Paid") {
      return res.status(403).json({
        message: "Payslip is available after payroll approval",
      });
    }

    const employee = payroll.employee;

    if (!employee) {
      return res.status(404).json({ message: "Payroll employee not found" });
    }

    const monthName = new Date(payroll.year, payroll.month - 1).toLocaleString(
      "en-IN",
      { month: "long" },
    );
    const filename = `Payslip-${safeFilePart(employee.employeeId)}-${monthName}-${payroll.year}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`,
    );

    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    doc.on("error", (error) => {
      console.error("Payslip PDF stream error:", error.message);
      if (!res.headersSent) {
        res.status(500).json({ message: "Unable to generate payslip" });
      } else {
        res.destroy(error);
      }
    });

    doc.pipe(res);

    const money = (amount) =>
      `INR ${Number(amount || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    doc.fontSize(22).text("PeopleSphere HRMS", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(17).text("SALARY SLIP", { align: "center" });
    doc.moveDown();

    doc.fontSize(11);
    doc.text(`Salary Month: ${monthName} ${payroll.year}`);
    doc.text(`Employee ID: ${employee.employeeId}`);
    doc.text(`Employee Name: ${employee.firstName} ${employee.lastName}`);
    doc.text(`Email: ${employee.email || "-"}`);
    doc.text(`Designation: ${employee.designation || "-"}`);
    doc.text(`Department: ${employee.department?.name || "-"}`);
    doc.moveDown();

    doc.fontSize(14).text("Earnings", { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11);
    doc.text(`Basic Salary: ${money(payroll.basicSalary)}`);
    doc.text(`HRA: ${money(payroll.hra)}`);
    doc.text(`Allowances: ${money(payroll.allowances)}`);
    doc.text(`Gross Salary: ${money(payroll.grossSalary)}`);
    doc.moveDown();

    doc.fontSize(14).text("Deductions", { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text(`Other Deductions: ${money(payroll.otherDeductions)}`);
    doc.moveDown();
    doc.fontSize(15).text(`NET SALARY: ${money(payroll.netSalary)}`, {
      underline: true,
    });
    doc.moveDown();
    doc.fontSize(10).fillColor("gray").text(`Payroll Status: ${payroll.status}`);
    doc.moveDown();
    doc.text("Development payroll only; not for actual salary payments.", {
      align: "center",
    });
    doc.moveDown(0.5);
    doc.text("This is a system-generated payslip.", { align: "center" });

    doc.end();
  } catch (error) {
    console.error("Payslip error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Unable to generate payslip",
      });
    }
  }
};

module.exports = { downloadPayslip };
