const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const { globalErrorHandler, sendError } = require("./utils/response");

// here are my routes
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.route");
const transactionRoutes = require("./routes/transaction.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();

// Middle ware
app.use(cors());
app.use(express.json());

// I added this to stop people from spamming my api
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, code: "RATE_LIMITED", message: "Too many requests, please try again later." },
});
app.use("/api", limiter);

// List of all routes

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Finance Dashboard API",
    version: "1.0.0",
    docs: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);

// if route not found
app.use((req, res) => {
  sendError(res, `Route ${req.method} ${req.path} not found`, 404, "NOT_FOUND");
});

// the big error handler at the end
app.use(globalErrorHandler);

module.exports = app;