
const Announcement = require("../models/Announcement.js");
const Notification = require("../models/Notification.js");
const User = require("../models/User.js");

// CREATE ANNOUNCEMENT
const createAnnouncement = async (req, res) => {
  try {
    const { title, description, targetAudience, publishAt, expiresAt } =
      req.body;

    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const allowedAudiences = ["ALL", "EMPLOYEES", "HR", "MANAGERS"];

    if (
      targetAudience &&
      !allowedAudiences.includes(targetAudience)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid target audience",
      });
    }

    const announcement = await Announcement.create({
      title: title.trim(),
      description: description.trim(),
      targetAudience: targetAudience || "ALL",
      publishAt: publishAt || new Date(),
      expiresAt: expiresAt || null,
      createdBy: req.user._id,
      status: "Draft",
    });

    res.status(201).json({
      success: true,
      message: "Announcement created successfully",
      announcement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create announcement",
      error: error.message,
    });
  }
};

// GET ALL ANNOUNCEMENTS (ADMIN)
const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      announcements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch announcements",
      error: error.message,
    });
  }
};

// GET PUBLISHED ANNOUNCEMENTS (EMPLOYEE)
const getPublishedAnnouncements = async (req, res) => {
  try {
    const userRole = req.user.role;

    let allowedAudiences = ["ALL"];

    if (userRole === "EMPLOYEE") {
      allowedAudiences.push("EMPLOYEES");
    }

    if (userRole === "HR_ADMIN") {
      allowedAudiences.push("EMPLOYEES", "HR");
    }

    if (userRole === "MANAGER") {
      allowedAudiences.push("EMPLOYEES", "MANAGERS");
    }

    if (userRole === "SUPER_ADMIN") {
      allowedAudiences = ["ALL", "EMPLOYEES", "HR", "MANAGERS"];
    }

    const now = new Date();

    const announcements = await Announcement.find({
      status: "Published",
      targetAudience: { $in: allowedAudiences },
      publishAt: { $lte: now },
      $or: [
        { expiresAt: null },
        { expiresAt: { $gte: now } },
      ],
    })
      .populate("createdBy", "name")
      .sort({ publishAt: -1 });

    res.status(200).json({
      success: true,
      announcements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch published announcements",
      error: error.message,
    });
  }
};

// UPDATE ANNOUNCEMENT
const updateAnnouncement = async (req, res) => {
  try {
    const { title, description, targetAudience, publishAt, expiresAt } =
      req.body;

    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty",
        });
      }
      announcement.title = title.trim();
    }

    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }
      announcement.description = description.trim();
    }

    if (targetAudience !== undefined) {
      const allowed = ["ALL", "EMPLOYEES", "HR", "MANAGERS"];

      if (!allowed.includes(targetAudience)) {
        return res.status(400).json({
          success: false,
          message: "Invalid target audience",
        });
      }

      announcement.targetAudience = targetAudience;
    }

    if (publishAt !== undefined) {
      announcement.publishAt = publishAt;
    }

    if (expiresAt !== undefined) {
      announcement.expiresAt = expiresAt || null;
    }

    await announcement.save();

    res.status(200).json({
      success: true,
      message: "Announcement updated successfully",
      announcement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update announcement",
      error: error.message,
    });
  }
};

// PUBLISH ANNOUNCEMENT
const publishAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    announcement.status = "Published";

    if (!announcement.publishAt || announcement.publishAt > new Date()) {
      announcement.publishAt = new Date();
    }

    await announcement.save();

    // Notify matching users
    const roleMap = {
      ALL: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"],
      EMPLOYEES: ["EMPLOYEE"],
      HR: ["HR_ADMIN"],
      MANAGERS: ["MANAGER"],
    };

    const roles = roleMap[announcement.targetAudience];

    const users = await User.find({
      role: { $in: roles },
      isActive: true,
    }).select("_id");

    if (users.length > 0) {
      const notifications = users.map((user) => ({
        recipient: user._id,
        title: "New Company Announcement",
        message: announcement.title,
        type: "ANNOUNCEMENT",
        link: "/announcements",
      }));

      await Notification.insertMany(notifications);
    }

    res.status(200).json({
      success: true,
      message: "Announcement published successfully",
      announcement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to publish announcement",
      error: error.message,
    });
  }
};

// ARCHIVE ANNOUNCEMENT
const archiveAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      { status: "Archived" },
      { new: true }
    );

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Announcement archived successfully",
      announcement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to archive announcement",
      error: error.message,
    });
  }
};

module.exports = {
  createAnnouncement,
  getAllAnnouncements,
  getPublishedAnnouncements,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
};
