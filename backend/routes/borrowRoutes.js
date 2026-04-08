const express = require("express");
const { body } = require("express-validator");
const { addBorrow, getBorrows, updateBorrow, deleteBorrow, addBorrowPayment, settleBorrow } = require("../controllers/borrowController");
const authMiddleware = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
  "/borrow",
  authMiddleware,
  [
    body("friendName").notEmpty(),
    body("amount").isFloat({ gt: 0 }),
    body("direction").optional().isIn(["borrowed", "lent"]),
    body("note").optional().isString(),
  ],
  validateRequest,
  addBorrow
);

router.get("/borrows", authMiddleware, getBorrows);
router.put(
  "/borrow/:id",
  authMiddleware,
  [
    body("friendName").notEmpty(),
    body("amount").isFloat({ gt: 0 }),
    body("direction").isIn(["borrowed", "lent"]),
    body("note").optional().isString(),
  ],
  validateRequest,
  updateBorrow
);
router.delete("/borrow/:id", authMiddleware, deleteBorrow);
router.post(
  "/borrow/pay/:id",
  authMiddleware,
  [body("amount").isFloat({ gt: 0 }), body("note").optional().isString(), body("date").optional().isISO8601()],
  validateRequest,
  addBorrowPayment
);
router.post("/borrow/settle/:id", authMiddleware, settleBorrow);

module.exports = router;
