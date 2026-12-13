const mongoose = require("mongoose");
const Goal = require("../models/Goal.js");
const Employee = require("../models/Employee.js");
const PerformanceReview = require("../models/PerformanceReview.js");

const goalStatuses = ["Not Started", "In Progress", "Completed"];
const priorities = ["Low", "Medium", "High"];
const ratingFields = [
  "quality",
  "productivity",
  "communication",
  "teamwork",
  "goals",
];

const createGoal = async (req, res) => {
  try {
    const {
      employee,
      title,
      description,
      dueDate,
      priority,
      target,
      measurement,
    } = req.body;

    if (!employee || !title || !dueDate) {
      return res.status(400).json({
        message: "Employee, title and due date are required",
      });
    }

    if (!mongoose.isValidObjectId(employee)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid due date" });
    }

    const employeeExists = await Employee.findOne({
      _id: employee,
      status: "Active",
    });

    if (!employeeExists) {
      return res.status(404).json({ message: "Active employee not found" });
    }

    const goal = await Goal.create({
      employee,
      title,
      description,
      dueDate: parsedDate,
      priority,
      target,
      measurement,
      assignedBy: req.user._id,
    });

    return res.status(201).json({
      message: "Employee goal created successfully",
      goal,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create goal",
      error: error.message,
    });
  }
};

const getGoals = async (req, res) => {
  try {
    const { employeeId, status, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (employeeId) {
      if (!mongoose.isValidObjectId(employeeId)) {
        return res.status(400).json({ message: "Invalid employee ID" });
      }
      filter.employee = employeeId;
    }

    if (status) {
      if (!goalStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid goal status" });
      }
      filter.status = status;
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    const [goals, total] = await Promise.all([
      Goal.find(filter)
        .populate("employee", "employeeId firstName lastName email")
        .populate("assignedBy", "name email")
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),
      Goal.countDocuments(filter),
    ]);

    return res.json({
      goals,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        pages: Math.ceil(total / safeLimit),
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch goals",
      error: error.message,
    });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { progress, status, title, description, dueDate, priority } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid goal ID" });
    }

    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({ message: "Goal not found" });
    }

    if (progress !== undefined) {
      const value = Number(progress);

      if (!Number.isFinite(value) || value < 0 || value > 100) {
        return res.status(400).json({
          message: "Progress must be between 0 and 100",
        });
      }

      goal.progress = value;
    }

    if (status !== undefined) {
      if (!goalStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid goal status" });
      }
      goal.status = status;
    }

    if (goal.progress === 100) goal.status = "Completed";
    if (goal.status === "Completed") goal.progress = 100;

    if (title !== undefined) goal.title = title;
    if (description !== undefined) goal.description = description;

    if (dueDate !== undefined) {
      const parsedDate = new Date(dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Invalid due date" });
      }
      goal.dueDate = parsedDate;
    }

    if (priority !== undefined) {
      if (!priorities.includes(priority)) {
        return res.status(400).json({ message: "Invalid priority" });
      }
      goal.priority = priority;
    }

    await goal.save();

    return res.json({
      message: "Goal updated successfully",
      goal,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update goal",
      error: error.message,
    });
  }
};

const createReview = async (req, res) => {
  try {
    const { employee, period, ratings, strengths, improvements, comments } =
      req.body;

    if (!employee || !period || !ratings) {
      return res.status(400).json({
        message: "Employee, review period and ratings are required",
      });
    }

    if (!mongoose.isValidObjectId(employee)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    for (const field of ratingFields) {
      const value = Number(ratings[field]);

      if (!Number.isInteger(value) || value < 1 || value > 5) {
        return res.status(400).json({
          message: `${field} rating must be between 1 and 5`,
        });
      }
    }

    const employeeExists = await Employee.findById(employee);

    if (!employeeExists) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const overallRating =
      ratingFields.reduce((sum, field) => sum + Number(ratings[field]), 0) /
      ratingFields.length;

    const review = await PerformanceReview.create({
      employee,
      reviewer: req.user._id,
      period,
      ratings,
      overallRating: Number(overallRating.toFixed(2)),
      strengths,
      improvements,
      comments,
    });

    return res.status(201).json({
      message: "Performance review created successfully",
      review,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A review already exists for this employee, reviewer and period",
      });
    }

    return res.status(500).json({
      message: "Failed to create review",
      error: error.message,
    });
  }
};

const getReviews = async (req, res) => {
  try {
    const { employeeId, period, status } = req.query;
    const filter = {};

    if (employeeId) {
      if (!mongoose.isValidObjectId(employeeId)) {
        return res.status(400).json({ message: "Invalid employee ID" });
      }
      filter.employee = employeeId;
    }

    if (period) filter.period = period;
    if (status) {
      if (!["Draft", "Submitted", "Acknowledged"].includes(status)) {
        return res.status(400).json({ message: "Invalid review status" });
      }
      filter.status = status;
    }

    const reviews = await PerformanceReview.find(filter)
      .populate("employee", "employeeId firstName lastName email")
      .populate("reviewer", "name email")
      .sort({ createdAt: -1 });

    return res.json({ reviews });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

const submitReview = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid review ID" });
    }

    const review = await PerformanceReview.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.status !== "Draft") {
      return res.status(400).json({
        message: "Only draft reviews can be submitted",
      });
    }

    review.status = "Submitted";
    review.submittedAt = new Date();

    await review.save();

    return res.json({
      message: "Performance review submitted successfully",
      review,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to submit review",
      error: error.message,
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  createReview,
  getReviews,
  submitReview,
};
