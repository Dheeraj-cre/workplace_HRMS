
const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    targetAudience: {
      type: String,
      enum: ["ALL", "EMPLOYEES", "HR", "MANAGERS"],
      default: "ALL",
    },

    publishAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Draft", "Published", "Archived"],
      default: "Draft",
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({ status: 1, publishAt: -1 });

module.exports = mongoose.model("Announcement", announcementSchema);
