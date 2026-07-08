const { validationResult } = require('express-validator');

/**
 * Run after express-validator checks.
 * If there are errors, respond with 422 + the list of messages.
 * Otherwise call next() to continue to the controller.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = { validate };
