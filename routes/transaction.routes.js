const express = require("express");
const { z } = require("zod");
const Transaction = require("../models/Transaction.model");
const { authenticate, isAdmin, isAnalystOrAdmin } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");
const { sendSuccess, AppError } = require("../utils/response");

const router = express.Router();

// you must be logged in to see or change transactions
router.use(authenticate);

// here are my validation schemas
const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Category is required"),
  date: z.string().optional(),
  notes: z.string().max(500).optional(),
});

const updateTransactionSchema = createTransactionSchema.partial();

// get all records with filtering and paging
router.get("/", async (req, res, next) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      page = 1,
      limit = 10,
      sortBy = "date",
      order = "desc",
    } = req.query;

    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = new RegExp(category, "i"); // case-insensitive search
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortOrder = order === "asc" ? 1 : -1;

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("createdBy", "name email")
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(Number(limit)),
      Transaction.countDocuments(filter),
    ]);

    sendSuccess(res, transactions, 200, {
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

// get only one record
router.get("/:id", async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id).populate("createdBy", "name email");
    if (!transaction) throw new AppError("Transaction not found", 404, "NOT_FOUND");
    sendSuccess(res, transaction);
  } catch (err) {
    next(err);
  }
});

// creating new one - only admin can do this
router.post("/", isAdmin, validate(createTransactionSchema), async (req, res, next) => {
  try {
    const transaction = await Transaction.create({
      ...req.body,
      createdBy: req.user._id,
    });
    sendSuccess(res, transaction, 201);
  } catch (err) {
    next(err);
  }
});

// update record
router.patch("/:id", isAdmin, validate(updateTransactionSchema), async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!transaction) throw new AppError("Transaction not found", 404, "NOT_FOUND");
    sendSuccess(res, transaction);
  } catch (err) {
    next(err);
  }
});

// delete record from db permanently
router.delete("/:id", isAdmin, async (req, res, next) => {
  try {
    // deleting it properly
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) throw new AppError("Transaction not found", 404, "NOT_FOUND");
    sendSuccess(res, { message: "Transaction deleted permanently" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;