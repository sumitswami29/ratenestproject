const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/adminController");
const { authenticate, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { nameRule, emailRule, addressRule, passwordRule } = require("../utils/validators");

router.use(authenticate, authorize("ADMIN"));
router.get("/dashboard", controller.dashboard);
router.get("/users", controller.listUsers);
router.get("/users/:id", controller.userDetails);
router.post("/users", nameRule, emailRule, addressRule, passwordRule,
  body("role").isIn(["ADMIN", "USER", "OWNER"]).withMessage("Choose a valid role."),
  validate, controller.createUser);
router.get("/stores", controller.listStores);
router.post("/stores", [
  body("name").trim().notEmpty().withMessage("Store name is required."),
  emailRule,
  addressRule,
  body("ownerId").isInt({ min: 1 }).withMessage("A valid owner is required.")
], validate, controller.createStore);

module.exports = router;
