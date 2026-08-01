const { Schema, model } = require("mongoose");

const attendanceRecordSchema = new Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, default: "" },
    status: { type: String, enum: ["present", "late", "absent"], default: "absent" },
  },
  { _id: false },
);

const attendanceSchema = new Schema(
  {
    batchId: { type: String, required: true },
    date: { type: String, required: true },
    records: { type: [attendanceRecordSchema], default: [] },
    savedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

attendanceSchema.index({ batchId: 1, date: 1 }, { unique: true });

module.exports = model("Attendance", attendanceSchema);
