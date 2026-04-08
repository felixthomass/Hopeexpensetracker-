const express = require("express");
const { body } = require("express-validator");
const {
  signup,
  login,
  googleLogin,
  updateMonthlyBudget,
  updateProfileImage,
} = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/signup",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
  ],
  validateRequest,
  signup
);

router.post(
  "/login",
  [body("email").isEmail(), body("password").notEmpty()],
  validateRequest,
  login
);

router.post(
  "/login/google",
  [body("credential").isString().notEmpty()],
  validateRequest,
  googleLogin
);

router.put(
  "/profile/monthly-budget",
  authMiddleware,
  [body("monthlyBudget").isFloat({ min: 0 })],
  validateRequest,
  updateMonthlyBudget
);

router.put(
  "/profile/avatar",
  authMiddleware,
  [body("profileImage").optional().isString()],
  validateRequest,
  updateProfileImage
);

module.exports = router;
