const router = require("express").Router();
const { body } = require("express-validator");
const controller = require("../controllers/storeController");
const { authenticate, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(authenticate);
router.get("/", authorize("USER"), controller.listStoresForUser);
router.post("/:storeId/ratings", authorize("USER"), [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be a whole number from 1 to 5.")
], validate, controller.submitRating);
router.get("/owner/dashboard", authorize("OWNER"), controller.ownerDashboard);

module.exports = router;
