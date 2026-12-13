require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/authRoutes.js");
const employeeRoutes = require("./routes/employeeRoutes.js");
const departmentRoutes = require("./routes/departmentRoutes.js");
const attendanceRoutes = require("./routes/attendanceRoutes.js");
const leaveRoutes = require("./routes/leaveRoutes.js");
const payrollRoutes = require("./routes/payrollRoutes.js");
const payslipRoutes = require("./routes/payslipRoutes.js");
const organizationRoutes = require("./routes/organizationRoutes.js");
const recruitmentRoutes = require("./routes/recruitmentRoutes.js");
const performanceRoutes = require("./routes/performanceRoutes.js");
const essRoutes = require("./routes/essRoutes.js");
const notificationRoutes = require("./routes/notificationRoutes.js");
const announcementRoutes = require("./routes/announcementRoutes.js");


const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PeopleSphere HRMS API is running",
  });
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payroll", payrollRoutes);
app.use("/api/payslips", payslipRoutes);
app.use("/api/organization", organizationRoutes);
app.use("/api/recruitment", recruitmentRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/ess", essRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/announcements", announcementRoutes);


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

module.exports = app;
