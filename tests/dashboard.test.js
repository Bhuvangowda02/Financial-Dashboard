// Tests for dashboard service aggregation logic
// Run: npm test

const mongoose = require("mongoose");
const Transaction = require("../models/Transaction.model");
const User = require("../models/user.model");
const { MongoMemoryServer } = require("mongodb-memory-server");
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
} = require("../services/dashboard.service");

let mongod;

// Use in-memory MongoDB for tests
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

beforeEach(async () => {
  await Transaction.deleteMany({});
});

const mockUserId = new mongoose.Types.ObjectId();

const createTransactions = async (data) => {
  return Transaction.insertMany(data.map((t) => ({ ...t, createdBy: mockUserId })));
};

describe("Dashboard Service", () => {
  describe("getSummary()", () => {
    it("returns correct totals and net balance", async () => {
      await createTransactions([
        { amount: 5000, type: "income", category: "Salary", date: new Date() },
        { amount: 1000, type: "income", category: "Freelance", date: new Date() },
        { amount: 2000, type: "expense", category: "Rent", date: new Date() },
      ]);

      const summary = await getSummary();
      expect(summary.totalIncome).toBe(6000);
      expect(summary.totalExpenses).toBe(2000);
      expect(summary.netBalance).toBe(4000);
    });

    it("returns zeros when no transactions exist", async () => {
      const summary = await getSummary();
      expect(summary.totalIncome).toBe(0);
      expect(summary.totalExpenses).toBe(0);
      expect(summary.netBalance).toBe(0);
    });
  });

  describe("getCategoryBreakdown()", () => {
    it("groups totals by category", async () => {
      await createTransactions([
        { amount: 1000, type: "expense", category: "Rent", date: new Date() },
        { amount: 500, type: "expense", category: "Groceries", date: new Date() },
        { amount: 200, type: "expense", category: "Rent", date: new Date() },
      ]);

      const breakdown = await getCategoryBreakdown("expense");
      const rent = breakdown.find((b) => b.category === "Rent");
      expect(rent.total).toBe(1200);
      expect(rent.count).toBe(2);
    });
  });

  describe("getRecentActivity()", () => {
    it("returns latest transactions in descending order", async () => {
      await createTransactions([
        { amount: 100, type: "income", category: "A", date: new Date("2025-01-01") },
        { amount: 200, type: "income", category: "B", date: new Date("2025-06-01") },
        { amount: 300, type: "income", category: "C", date: new Date("2025-03-01") },
      ]);

      const recent = await getRecentActivity(3);
      expect(recent[0].amount).toBe(200); // most recent first
    });

    it("respects limit parameter", async () => {
      await createTransactions([
        { amount: 100, type: "income", category: "A", date: new Date() },
        { amount: 200, type: "income", category: "B", date: new Date() },
        { amount: 300, type: "income", category: "C", date: new Date() },
      ]);

      const recent = await getRecentActivity(2);
      expect(recent.length).toBe(2);
    });
  });
});