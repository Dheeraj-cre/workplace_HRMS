const mongoose = require("mongoose");

const performanceReviewSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
      index: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    period: {
      type: String,
      required: true,
      trim: true,
    },
    ratings: {
      quality: { type: Number, min: 1, max: 5, required: true },
      productivity: { type: Number, min: 1, max: 5, required: true },
      communication: { type: Number, min: 1, max: 5, required: true },
      teamwork: { type: Number, min: 1, max: 5, required: true },
      goals: { type: Number, min: 1, max: 5, required: true },
    },
    overallRating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    strengths: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    improvements: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    comments: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Acknowledged"],
      default: "Draft",
    },
    submittedAt: Date,
    acknowledgedAt: Date,
  },
  { timestamps: true },
);

performanceReviewSchema.index(
  { employee: 1, reviewer: 1, period: 1 },
  { unique: true },
);

module.exports = mongoose.model("PerformanceReview", performanceReviewSchema);
