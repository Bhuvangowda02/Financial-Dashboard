const express = require("express");
const { z } = require("zod");
const User = require("../models/user.model");
const { authenticate, isAdmin } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");
const { sendSuccess, AppError } = require("../utils/response");

const router = express.Router();

// only admin can manage users
router.use(authenticate, isAdmin);

const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  role: z.enum(["viewer", "analyst", "admin"]).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

// getting list of all users
router.get("/", async (req, res, next) => {
  try {
    const { role, status, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    sendSuccess(res, users, 200, {
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id — get single user
router.get("/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError("User not found", 404, "NOT_FOUND");
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});

// changing user role or something
router.patch("/:id", validate(updateUserSchema), async (req, res, next) => {
  try {
    // an admin should not deactivate himself!
    if (req.params.id === req.user._id.toString() && req.body.status === "inactive") {
      throw new AppError("You cannot deactivate your own account", 400, "INVALID_OPERATION");
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!user) throw new AppError("User not found", 404, "NOT_FOUND");
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id — remove user
router.delete("/:id", async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      throw new AppError("You cannot delete your own account", 400, "INVALID_OPERATION");
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) throw new AppError("User not found", 404, "NOT_FOUND");

    sendSuccess(res, { message: "User deleted successfully" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;