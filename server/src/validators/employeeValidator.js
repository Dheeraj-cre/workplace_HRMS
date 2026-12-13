const { z } = require("zod");

const employeeSchema = z.object({
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  gender: z.enum(["Male", "Female", "Other"]),
  department: z.string().regex(/^[a-f\d]{24}$/i),
  designation: z.string().trim().min(2).max(100),
  joiningDate: z.string().min(1),
  employmentType: z.enum(["Full-Time", "Part-Time", "Contract", "Intern"]),
  address: z.string().max(300).optional().default(""),
});

const validateEmployee = (req, res, next) => {
  const result = employeeSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

module.exports = { employeeSchema, validateEmployee };
