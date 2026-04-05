const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user.model");
const Transaction = require("../models/Transaction.model");

// this function adds some demo data to the database
const seedData = async (clear = false) => {
  if (clear) {
    await User.deleteMany({});
    await Transaction.deleteMany({});
    console.log("deleted old data");
  }

  // here I am making some fake users
  const hashedPassword = await bcrypt.hash("password123", 10);

  const demoUsers = [
    {
      name: "Alice Admin",
      email: "admin@finance.com",
      password: hashedPassword,
      role: "admin",
      status: "active",
    },
    {
      name: "Bob Analyst",
      email: "analyst@finance.com",
      password: hashedPassword,
      role: "analyst",
      status: "active",
    },
    {
      name: "Charlie Viewer",
      email: "viewer@finance.com",
      password: hashedPassword,
      role: "viewer",
      status: "active",
    },
  ];

  const createdUsers = await User.insertMany(demoUsers);
  const admin = createdUsers.find(u => u.role === 'admin');
  console.log("added demo users");

  // now adding some transactions for the charts
  const categories = ["Salary", "Rent", "Groceries", "Utilities", "Freelance", "Entertainment", "Travel", "Medical"];
  const transactions = [];
  const baseDate = new Date(); // Start from today

  for (let i = 0; i < 30; i++) {
    const type = i % 3 === 0 ? "expense" : "income";
    const monthOffset = i % 6;
    const txDate = new Date(baseDate);
    txDate.setMonth(txDate.getMonth() - monthOffset);
    txDate.setDate((i % 28) + 1);

    transactions.push({
      amount: Math.floor(Math.random() * 5000) + 100,
      type,
      category: categories[i % categories.length],
      date: txDate,
      notes: `Seeded transaction #${i + 1}`,
      createdBy: admin._id,
    });
  }

  await Transaction.insertMany(transactions);
  console.log("added transactions");

  console.log("\n--- My Demo Users ---");
  console.log("admin: admin@finance.com / password123");
  console.log("---------------------\n");
};

// if I run this file directly from terminal
if (require.main === module) {
  const connectDB = require("./db");
  (async () => {
    // connect to DB first
    await connectDB();
    // clear and seed everything
    await seedData(true);
    process.exit(0);
  })().catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = seedData;