require("dotenv").config();

const mongoose = require("mongoose");
const Department = require("../src/models/Department.js");

const seedDepartments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const departments = [
      "IT",
      "HR",
      "Finance",
      "Sales",
      "Marketing",
      "Operations",
    ];

    for (const name of departments) {
      await Department.updateOne(
        { name },
        {
          $setOnInsert: {
            name,
            description: `${name} Department`,
          },
        },
        { upsert: true },
      );
    }

    console.log("Departments created successfully!");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDepartments();
