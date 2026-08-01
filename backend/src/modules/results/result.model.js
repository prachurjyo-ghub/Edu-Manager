const { Schema, model } = require("mongoose");

const resultEntrySchema = new Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, default: "" },
    marks: { type: Number, default: 0 },
    remarks: { type: String, default: "" },
    grade: { type: String, default: "" },
    status: { type: String, default: "Fail" },
  },
  { _id: false },
);

const resultSchema = new Schema(
  {
    examId: { type: String, required: true, unique: true },
    examName: { type: String, default: "" },
    batchId: { type: String, default: "" },
    subject: { type: String, default: "" },
    fullMarks: { type: Number, default: 100 },
    passMarks: { type: Number, default: 40 },
    results: { type: [resultEntrySchema], default: [] },
    savedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

module.exports = model("Result", resultSchema);
