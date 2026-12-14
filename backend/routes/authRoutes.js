const router = require("express").Router();
const { body } = require("express-validator");
const auth = require("../controllers/authController");
const { authenticate } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { nameRule, emailRule, addressRule, passwordRule } = require("../utils/validators");

router.post("/signup", nameRule, emailRule, addressRule, passwordRule, validate, auth.signup);
router.post("/login", [
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").notEmpty().withMessage("Password is required.")
], validate, auth.login);
router.get("/me", authenticate, auth.me);
router.put("/password", authenticate, [
  body("currentPassword").notEmpty().withMessage("Current password is required."),
  body("newPassword").isLength({ min: 8, max: 16 }).withMessage("New password must contain 8 to 16 characters.")
    .matches(/[A-Z]/).withMessage("New password must contain an uppercase letter.")
    .matches(/[^A-Za-z0-9]/).withMessage("New password must contain a special character.")
], validate, auth.changePassword);

module.exports = router;
