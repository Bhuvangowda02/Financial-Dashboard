const { sendError } = require("../utils/response");

// function to check if input data is correct
const validate = (schema) => async (req, res, next) => {
  try {
    // only keep the good fields
    req.body = await schema.parseAsync(req.body);
    next();
  } catch (err) {
    // if something is wrong with data
    const message = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ");
    next(new AppError(message, 400, "VALIDATION_ERROR"));
  }
};

module.exports = { validate };