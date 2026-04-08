const Expense = require("../models/Expense");

const addExpense = async (req, res) => {
  try {
    const { title, amount, category, note, date } = req.body;
    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      note,
      date,
    });

    return res.status(201).json({ message: "Expense added", expense });
  } catch (error) {
    return res.status(500).json({ message: "Could not add expense", error: error.message });
  }
};

const getExpenses = async (req, res) => {
  try {
    const { category, from, to } = req.query;
    const filter = { user: req.user._id };

    if (category) {
      filter.category = category;
    }

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });

    return res.status(200).json({ expenses });
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch expenses", error: error.message });
  }
};

const updateExpense = async (req, res) => {
  try {
    const { id, title, amount, category, note, date } = req.body;

    const expense = await Expense.findOne({ _id: id, user: req.user._id });
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    expense.title = title ?? expense.title;
    expense.amount = amount ?? expense.amount;
    expense.category = category ?? expense.category;
    expense.note = note ?? expense.note;
    expense.date = date ?? expense.date;

    await expense.save();

    return res.status(200).json({ message: "Expense updated", expense });
  } catch (error) {
    return res.status(500).json({ message: "Could not update expense", error: error.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.query;
    const deleted = await Expense.findOneAndDelete({ _id: id, user: req.user._id });

    if (!deleted) {
      return res.status(404).json({ message: "Expense not found" });
    }

    return res.status(200).json({ message: "Expense deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Could not delete expense", error: error.message });
  }
};

module.exports = {
  addExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
};
