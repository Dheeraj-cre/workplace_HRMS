const fs = require("fs");
const path = require("path");
const Job = require("../models/Job.js");
const JobApplication = require("../models/JobApplication.js");
const Department = require("../models/Department.js");
const mongoose = require("mongoose");

const applicationStages = [
  "Applied",
  "Screening",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected",
  "On Hold",
];

const resumeDirectory = path.resolve(__dirname, "../../uploads/resumes");

function removeUploadedResume(file) {
  if (!file?.path) return;

  const resolvedPath = path.resolve(file.path);
  const relativePath = path.relative(resumeDirectory, resolvedPath);

  if (
    !relativePath ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    return;
  }

  try {
    if (fs.existsSync(resolvedPath)) fs.unlinkSync(resolvedPath);
  } catch (error) {
    console.error("Unable to remove rejected resume upload:", error.message);
  }
}

const createJob = async (req, res) => {
  try {
    const {
      title,
      department,
      location,
      employmentType,
      experience,
      salaryRange,
      vacancies,
      description,
      requirements,
      skills,
      applicationDeadline,
      status,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      !mongoose.isValidObjectId(department) ||
      typeof location !== "string" ||
      !location.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !Number.isInteger(Number(vacancies)) ||
      Number(vacancies) < 1
    ) {
      return res.status(400).json({
        message: "Please provide valid job details",
      });
    }

    if (applicationDeadline && Number.isNaN(new Date(applicationDeadline).getTime())) {
      return res.status(400).json({ message: "Invalid application deadline" });
    }

    const validDepartment = await Department.findOne({
      _id: department,
      isActive: true,
    });

    if (!validDepartment) {
      return res.status(400).json({
        message: "Please select a valid department",
      });
    }

    const job = await Job.create({
      title: title.trim(),
      department,
      location: location.trim(),
      employmentType,
      experience,
      salaryRange,
      vacancies: Number(vacancies),
      description: description.trim(),
      requirements: Array.isArray(requirements) ? requirements : [],
      skills: Array.isArray(skills) ? skills : [],
      applicationDeadline: applicationDeadline || null,
      status: status || "Open",
      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to create job",
    });
  }
};

const getJobs = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status) {
      if (!["Draft", "Open", "Closed"].includes(status)) {
        return res.status(400).json({ message: "Invalid job status" });
      }
      filter.status = status;
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = {
        $regex: safeSearch,
        $options: "i",
      };
    }

    const jobs = await Job.find(filter)
      .populate("department", "name")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch jobs",
    });
  }
};

const updateJob = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID" });
    }

    const allowedFields = [
      "title",
      "department",
      "location",
      "employmentType",
      "experience",
      "salaryRange",
      "vacancies",
      "description",
      "requirements",
      "skills",
      "applicationDeadline",
      "status",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.department) {
      if (!mongoose.isValidObjectId(updates.department)) {
        return res.status(400).json({ message: "Invalid department" });
      }

      const validDepartment = await Department.findOne({
        _id: updates.department,
        isActive: true,
      });

      if (!validDepartment) {
        return res.status(400).json({
          message: "Invalid department",
        });
      }
    }

    if (
      updates.vacancies !== undefined &&
      (!Number.isInteger(Number(updates.vacancies)) ||
        Number(updates.vacancies) < 1)
    ) {
      return res.status(400).json({
        message: "Vacancies must be at least 1",
      });
    }

    if (
      updates.applicationDeadline &&
      Number.isNaN(new Date(updates.applicationDeadline).getTime())
    ) {
      return res.status(400).json({ message: "Invalid application deadline" });
    }

    if (updates.vacancies !== undefined) {
      updates.vacancies = Number(updates.vacancies);
    }

    const job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("department", "name");

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update job",
    });
  }
};

const createApplication = async (req, res) => {
  try {
    const {
      job,
      candidateName,
      email,
      phone,
      experience,
      currentCompany,
    } = req.body;

    let skills = req.body.skills || [];

    if (typeof skills === "string") {
      try {
        skills = JSON.parse(skills);
      } catch {
        skills = [];
      }
    }

    if (
      !mongoose.isValidObjectId(job) ||
      typeof candidateName !== "string" ||
      !candidateName.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof phone !== "string" ||
      !/^\d{10}$/.test(phone.trim())
    ) {
      removeUploadedResume(req.file);
      return res.status(400).json({
        message: "Please provide valid candidate details",
      });
    }

    const jobOpening = await Job.findOne({
      _id: job,
      status: "Open",
    });

    if (!jobOpening) {
      removeUploadedResume(req.file);
      return res.status(404).json({
        message: "Open job not found",
      });
    }

    if (
      jobOpening.applicationDeadline &&
      jobOpening.applicationDeadline < new Date()
    ) {
      removeUploadedResume(req.file);
      return res.status(400).json({
        message: "Application deadline has passed",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const duplicate = await JobApplication.findOne({
      job,
      email: normalizedEmail,
    });

    if (duplicate) {
      removeUploadedResume(req.file);
      return res.status(409).json({
        message: "This candidate has already applied for this job",
      });
    }

    const application = await JobApplication.create({
      job,
      candidateName: candidateName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      experience,
      currentCompany,
      skills: Array.isArray(skills) ? skills : [],
      resumeFileName: req.file?.filename || "",
      resumeOriginalName: req.file?.originalname || "",
      resumeMimeType: req.file?.mimetype || "",
    });

    return res.status(201).json({
      message: "Candidate application created successfully",
      application,
    });
  } catch (error) {
    removeUploadedResume(req.file);
    return res.status(500).json({
      message: "Unable to create application",
    });
  }
};

const getApplications = async (req, res) => {
  try {
    const { jobId, stage, search } = req.query;
    const filter = {};

    if (jobId) {
      if (!mongoose.isValidObjectId(jobId)) {
        return res.status(400).json({ message: "Invalid job ID" });
      }
      filter.job = jobId;
    }

    if (stage) {
      if (!applicationStages.includes(stage)) {
        return res.status(400).json({ message: "Invalid application stage" });
      }
      filter.stage = stage;
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { candidateName: { $regex: safeSearch, $options: "i" } },
        { email: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const applications = await JobApplication.find(filter)
      .populate("job", "title location")
      .populate("reviewedBy", "name")
      .sort({ appliedAt: -1 });

    return res.json({
      count: applications.length,
      applications,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch applications",
    });
  }
};

const updateApplication = async (req, res) => {
  try {
    const { stage, interviewDate, interviewFeedback, notes } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    if (stage && !applicationStages.includes(stage)) {
      return res.status(400).json({
        message: "Invalid application stage",
      });
    }

    if (
      interviewDate &&
      Number.isNaN(new Date(interviewDate).getTime())
    ) {
      return res.status(400).json({ message: "Invalid interview date" });
    }

    const updates = {};

    if (stage !== undefined) updates.stage = stage;
    if (interviewDate !== undefined) {
      updates.interviewDate = interviewDate || null;
    }
    if (interviewFeedback !== undefined) {
      updates.interviewFeedback = interviewFeedback;
    }
    if (notes !== undefined) updates.notes = notes;
    updates.reviewedBy = req.user._id;

    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    )
      .populate("job", "title location")
      .populate("reviewedBy", "name");

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    return res.json({
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to update application",
    });
  }
};

const downloadCandidateResume = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    const application = await JobApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        message: "Candidate application not found",
      });
    }

    if (!application.resumeFileName) {
      return res.status(404).json({
        message: "Resume not available",
      });
    }

    const safeFileName = path.basename(application.resumeFileName);

    if (safeFileName !== application.resumeFileName) {
      return res.status(400).json({
        message: "Invalid resume file reference",
      });
    }

    const filePath = path.resolve(resumeDirectory, safeFileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "Resume file not found on server",
      });
    }

    return res.download(
      filePath,
      application.resumeOriginalName || "candidate-resume",
    );
  } catch (error) {
    return res.status(500).json({
      message: "Unable to download resume",
    });
  }
};

module.exports = {
  createJob,
  getJobs,
  updateJob,
  createApplication,
  getApplications,
  updateApplication,
  downloadCandidateResume,
};
