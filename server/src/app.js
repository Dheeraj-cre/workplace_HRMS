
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

// Allowed frontend domains
const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
  "https://client-nine-alpha-73.vercel.app",
].filter(Boolean);

// CORS configuration - must be before API routes
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(helmet());

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Workplace HRMS API is running",
  });
});

// Login rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.use("/api/auth/login", authLimiter);

// API routes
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

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

module.exports = app;
