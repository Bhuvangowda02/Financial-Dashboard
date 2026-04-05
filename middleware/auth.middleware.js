const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { AppError } = require("../utils/response");

// check if user is logged in
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // no token means they are not logged in!
      throw new AppError("No token provided", 401, "UNAUTHORIZED");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      throw new AppError("User no longer exists", 401, "UNAUTHORIZED");
    }

    if (user.status === "inactive") {
      throw new AppError("Account is inactive. Contact an admin.", 403, "ACCOUNT_INACTIVE");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// function to check if user has the right role
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Not authenticated", 401, "UNAUTHORIZED"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(" or ")}`,
          403,
          "FORBIDDEN"
        )
      );
    }

    next();
  };
};

// shortcuts for my routes
const isAdmin = requireRole(["admin"]);
const isAnalystOrAdmin = requireRole(["analyst", "admin"]);
const isAnyRole = requireRole(["viewer", "analyst", "admin"]);

module.exports = { authenticate, requireRole, isAdmin, isAnalystOrAdmin, isAnyRole };