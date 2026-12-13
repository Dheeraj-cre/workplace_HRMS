const Department = require("../models/Department.js");

const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      isActive: true,
    }).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      departments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
    });
  }
};

module.exports = { getDepartments };
