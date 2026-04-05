const Transaction = require("../models/Transaction.model");

// this gets the total income, expenses, and net balance
const getSummary = async () => {
  const result = await Transaction.aggregate([
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
      },
    },
  ]);

  const summary = { totalIncome: 0, totalExpenses: 0, netBalance: 0 };

  result.forEach(({ _id, total }) => {
    if (_id === "income") summary.totalIncome = total;
    if (_id === "expense") summary.totalExpenses = total;
  });

  summary.netBalance = summary.totalIncome - summary.totalExpenses;
  return summary;
};

// grouping data by category to show in pie chart or something
const getCategoryBreakdown = async (type) => {
  const match = {};
  if (type) match.type = type;

  const result = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: { category: "$category", type: "$type" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  return result.map(({ _id, total, count }) => ({
    category: _id.category,
    type: _id.type,
    total,
    count,
  }));
};

// chart data for the last few months
const getMonthlyTrends = async (months = 6) => {
  const since = new Date();
  since.setMonth(since.getMonth() - months);

  const result = await Transaction.aggregate([
    { $match: { date: { $gte: since } } },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // making the data look better for the chart: { month: "2025-01", income: 0, expense: 0 }
  const trendMap = {};

  result.forEach(({ _id, total }) => {
    const key = `${_id.year}-${String(_id.month).padStart(2, "0")}`;
    if (!trendMap[key]) trendMap[key] = { month: key, income: 0, expense: 0 };
    trendMap[key][_id.type] = total;
  });

  return Object.values(trendMap);
};

// just get the latest 10 transactions
const getRecentActivity = async (limit = 10) => {
  return Transaction.find()
    .populate("createdBy", "name")
    .sort({ date: -1 })
    .limit(limit);
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity };