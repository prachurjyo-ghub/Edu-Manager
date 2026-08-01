const { Schema, model } = require("mongoose");

const examSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    batchId: { type: String, default: "" },
    batch: { type: String, default: "" },
    subject: { type: String, default: "" },
    date: { type: String, default: "" },
    startTime: { type: String, default: "" },
    endTime: { type: String, default: "" },
    fullMarks: { type: Number, default: 100 },
    passMarks: { type: Number, default: 40 },
    instructions: { type: String, default: "" },
    status: { type: String, default: "Upcoming" },
  },
  { timestamps: true },
);

module.exports = model("Exam", examSchema);
