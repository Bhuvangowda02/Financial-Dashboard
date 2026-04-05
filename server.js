require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const User = require("./models/user.model");
const seedData = require("./config/seed");

const PORT = process.env.PORT || 8080;

const start = async () => {
  // connect to the database first
  // it checks if we use Atlas or memory DB
  const isFallback = await connectDB();

  // if no users, then add some demo ones
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log("db is empty, so I am adding some demo data now...");
    await seedData(false);
  } else {
    console.log(`found ${userCount} users in the database`);
  }

  app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}!!`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    if (isFallback) console.log("I am using memory database because Atlas did not connect. Data will be lost!");
  });
};

start().catch(err => {
  console.error("Failed to start server:", err);
  process.exit(1);
});