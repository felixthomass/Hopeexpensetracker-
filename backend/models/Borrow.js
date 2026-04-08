const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const borrowSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    friendName: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    direction: {
      type: String,
      enum: ["borrowed", "lent"],
      default: "borrowed",
    },
    paid: {
      type: Number,
      min: 0,
      default: 0,
    },
    payments: {
      type: [paymentSchema],
      default: [],
    },
    dueDate: {
      type: Date,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

borrowSchema.pre("validate", function normalizePaidAndPayments() {
  if (!Array.isArray(this.payments)) {
    this.payments = [];
  }

  const totalPaid = this.payments.reduce((sum, payment) => {
    const value = Number(payment?.amount || 0);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0);

  this.paid = Number.isFinite(this.paid) ? this.paid : totalPaid;

  if (this.paid < 0) {
    this.paid = 0;
  }

  const reconciledPaid = Math.max(this.paid, totalPaid);
  this.paid = Math.min(reconciledPaid, this.amount);

  if (this.paid > totalPaid) {
    const remainingFromPayments = this.paid - totalPaid;
    if (remainingFromPayments > 0) {
      this.payments.push({
        amount: remainingFromPayments,
        date: new Date(),
        note: "Auto-adjusted payment",
      });
    }
  }
});

module.exports = mongoose.model("Borrow", borrowSchema, "BorrowRecords");
