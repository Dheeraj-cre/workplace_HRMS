const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started",
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    target: {
      type: String,
      trim: true,
    },
    measurement: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

goalSchema.index({ employee: 1, dueDate: 1 });
goalSchema.index({ status: 1 });

module.exports = mongoose.model("Goal", goalSchema);
