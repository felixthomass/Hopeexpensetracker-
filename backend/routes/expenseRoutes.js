const express = require("express");
const { body, query } = require("express-validator");
const {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/add-expense",
  authMiddleware,
  [
    body("title").trim().notEmpty(),
    body("amount").isFloat({ gt: 0 }),
    body("category").isIn(["Food", "Petrol", "Travel", "Service"]),
  ],
  validateRequest,
  addExpense
);

router.get(
  "/expenses",
  authMiddleware,
  [
    query("category").optional().isIn(["Food", "Petrol", "Travel", "Service"]),
    query("from").optional().isISO8601(),
    query("to").optional().isISO8601(),
  ],
  validateRequest,
  getExpenses
);

router.put(
  "/update-expense",
  authMiddleware,
  [body("id").notEmpty(), body("amount").optional().isFloat({ gt: 0 })],
  validateRequest,
  updateExpense
);

router.delete(
  "/delete-expense",
  authMiddleware,
  [query("id").notEmpty()],
  validateRequest,
  deleteExpense
);

module.exports = router;
