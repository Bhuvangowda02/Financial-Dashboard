const express = require("express");
const { authenticate, isAnyRole, isAnalystOrAdmin } = require("../middleware/auth.middleware");
const { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity } = require("../services/dashboard.service");
const { sendSuccess } = require("../utils/response");

const router = express.Router();

// Basic dashboard access (summary + recent) is open to all authenticated roles.
// Analyst-specific trend/breakdown endpoints require analyst or admin.
router.use(authenticate);

// basic data for everyone
router.get("/summary", isAnyRole, async (req, res, next) => {
  try {
    const summary = await getSummary();
    sendSuccess(res, summary);
  } catch (err) {
    next(err);
  }
});

// breakdown for analysts and admins
router.get("/categories", isAnalystOrAdmin, async (req, res, next) => {
  try {
    const { type } = req.query;
    const breakdown = await getCategoryBreakdown(type);
    sendSuccess(res, breakdown);
  } catch (err) {
    next(err);
  }
});

// trend data
router.get("/trends", isAnalystOrAdmin, async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const trends = await getMonthlyTrends(months);
    sendSuccess(res, trends);
  } catch (err) {
    next(err);
  }
});

// recent stuff
router.get("/recent", isAnyRole, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const recent = await getRecentActivity(limit);
    sendSuccess(res, recent);
  } catch (err) {
    next(err);
  }
});

module.exports = router;