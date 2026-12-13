const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    candidateName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      default: "Fresher",
    },
    currentCompany: {
      type: String,
      default: "",
    },
    skills: {
      type: [String],
      default: [],
    },
    resumeFileName: {
      type: String,
      default: "",
    },
    resumeOriginalName: {
      type: String,
      default: "",
    },
    resumeMimeType: {
      type: String,
      default: "",
    },
    stage: {
      type: String,
      enum: [
        "Applied",
        "Screening",
        "Shortlisted",
        "Interview",
        "Selected",
        "Rejected",
        "On Hold",
      ],
      default: "Applied",
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    interviewFeedback: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

jobApplicationSchema.index({ job: 1, email: 1 });
jobApplicationSchema.index({ job: 1, stage: 1 });

module.exports = mongoose.model("JobApplication", jobApplicationSchema);
