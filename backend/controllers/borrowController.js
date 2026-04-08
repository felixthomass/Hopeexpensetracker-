const Borrow = require("../models/Borrow");

const normalizeBorrowPayload = (body = {}) => {
  const amount = Number(body.amount);

  const payload = {
    friendName: String(body.friendName || "").trim(),
    amount,
    direction: body.direction === "lent" ? "lent" : "borrowed",
    paid: 0,
    payments: [],
    note: typeof body.note === "string" ? body.note : "",
  };

  if (body.dueDate) {
    payload.dueDate = body.dueDate;
  }

  return payload;
};

const toBorrowView = (record) => {
  const plain = typeof record.toObject === "function" ? record.toObject() : record;
  const payments = Array.isArray(plain.payments) ? plain.payments : [];
  const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const paid = Math.min(Math.max(Number(plain.paid || totalPaid), 0), Number(plain.amount || 0));
  const effectiveTotalPaid = Math.min(Math.max(totalPaid, paid), Number(plain.amount || 0));
  const remaining = Math.max(Number(plain.amount || 0) - effectiveTotalPaid, 0);
  const status = remaining === 0 ? "settled" : "pending";

  return {
    ...plain,
    paid: effectiveTotalPaid,
    totalPaid: effectiveTotalPaid,
    remaining,
    status,
  };
};

const sendBorrowError = (res, message, error) => {
  const statusCode = error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;
  return res.status(statusCode).json({ message, error: error.message });
};

const addBorrow = async (req, res) => {
  try {
    const payload = normalizeBorrowPayload(req.body);
    const record = await Borrow.create({
      user: req.user._id,
      ...payload,
    });

    return res.status(201).json({ message: "Borrow record added", record: toBorrowView(record) });
  } catch (error) {
    return sendBorrowError(res, "Could not add borrow record", error);
  }
};

const getBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ borrows: borrows.map(toBorrowView) });
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch borrow records", error: error.message });
  }
};

const updateBorrow = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Borrow.findOne({ _id: id, user: req.user._id });

    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    const payload = normalizeBorrowPayload(req.body);
    Object.assign(record, payload);

    await record.save();

    return res.status(200).json({ message: "Borrow record updated", record: toBorrowView(record) });
  } catch (error) {
    return sendBorrowError(res, "Could not update borrow record", error);
  }
};

const addBorrowPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const paymentAmount = Number(req.body.amount);
    const paymentDate = req.body.date ? new Date(req.body.date) : new Date();
    const paymentNote = typeof req.body.note === "string" ? req.body.note : "";

    const record = await Borrow.findOne({ _id: id, user: req.user._id });
    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      return res.status(400).json({ message: "Payment amount must be greater than 0" });
    }

    const alreadyPaid = Number(record.paid || 0);
    const remaining = Math.max(record.amount - alreadyPaid, 0);
    if (remaining === 0) {
      return res.status(400).json({ message: "Borrow record is already settled" });
    }

    const acceptedAmount = Math.min(paymentAmount, remaining);
    record.payments.push({ amount: acceptedAmount, date: paymentDate, note: paymentNote });
    record.paid = Math.min(alreadyPaid + acceptedAmount, record.amount);

    await record.save();
    return res.status(200).json({ message: "Payment added", record: toBorrowView(record) });
  } catch (error) {
    return sendBorrowError(res, "Could not add payment", error);
  }
};

const settleBorrow = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Borrow.findOne({ _id: id, user: req.user._id });
    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    const alreadyPaid = Number(record.paid || 0);
    const remaining = Math.max(record.amount - alreadyPaid, 0);
    if (remaining > 0) {
      record.payments.push({
        amount: remaining,
        date: new Date(),
        note: "Settled in full",
      });
    }
    record.paid = record.amount;

    await record.save();
    return res.status(200).json({ message: "Borrow record settled", record: toBorrowView(record) });
  } catch (error) {
    return sendBorrowError(res, "Could not settle borrow record", error);
  }
};

const deleteBorrow = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Borrow.findOneAndDelete({ _id: id, user: req.user._id });

    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    return res.status(200).json({ message: "Borrow record deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete borrow record", error: error.message });
  }
};

module.exports = { addBorrow, getBorrows, updateBorrow, deleteBorrow, addBorrowPayment, settleBorrow };
