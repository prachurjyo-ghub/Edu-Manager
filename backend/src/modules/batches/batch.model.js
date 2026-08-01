const { Schema, model } = require("mongoose");

const batchSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, default: "" },
    teacherId: { type: String, default: "" },
    teacher: { type: String, default: "" },
    room: { type: String, default: "" },
    days: { type: [String], default: [] },
    startTime: { type: String, default: "" },
    endTime: { type: String, default: "" },
    maxStudents: { type: Number, default: 0 },
    monthlyFee: { type: Number, default: 0 },
    status: { type: String, default: "Active" },
  },
  { timestamps: true },
);

module.exports = model("Batch", batchSchema);
