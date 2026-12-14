const { body } = require("express-validator");

const nameRule = body("name")
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage("Name must contain between 20 and 60 characters.");

const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("Enter a valid email address.")
  .normalizeEmail();

const addressRule = body("address")
  .trim()
  .isLength({ max: 400 })
  .withMessage("Address cannot exceed 400 characters.");

const passwordRule = body("password")
  .isLength({ min: 8, max: 16 })
  .withMessage("Password must contain 8 to 16 characters.")
  .matches(/[A-Z]/)
  .withMessage("Password must contain at least one uppercase letter.")
  .matches(/[^A-Za-z0-9]/)
  .withMessage("Password must contain at least one special character.");

module.exports = { nameRule, emailRule, addressRule, passwordRule };
