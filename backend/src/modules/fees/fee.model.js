const { Schema, model } = require("mongoose");

const feeSchema = new Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, default: "" },
    month: { type: String, default: "" },
    monthKey: { type: String, default: "" },
    payable: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    due: { type: Number, default: 0 },
    method: { type: String, default: "" },
    paidBy: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: { type: String, default: "Partial" },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

module.exports = model("Fee", feeSchema);
