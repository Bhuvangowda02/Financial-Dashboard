const express = require("express");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const User = require("../models/user.model");
const { validate } = require("../middleware/validate.middleware");
const { sendSuccess, AppError } = require("../utils/response");

const router = express.Router();

// Zod schemas for validation
const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["viewer", "analyst", "admin"]).optional(),
});

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// route for registration
router.post("/register", validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // checking if email already exists
    const existing = await User.findOne({ email });
    if (existing) throw new AppError("Email already registered", 409, "DUPLICATE_ERROR");

    const user = await User.create({ name, email, password, role });
    const token = signToken(user._id, user.role);

    sendSuccess(res, { user, token }, 201);
  } catch (err) {
    next(err);
  }
});

// route for logging in
router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // find the user by email
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
    }

    if (user.status === "inactive") {
      throw new AppError("Account is inactive. Contact an admin.", 403, "ACCOUNT_INACTIVE");
    }

    const token = signToken(user._id, user.role);

    // Remove password from response
    user.password = undefined;
    sendSuccess(res, { user, token });
  } catch (err) {
    next(err);
  }
});

module.exports = router;