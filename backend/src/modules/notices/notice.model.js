const { Schema, model } = require("mongoose");

const noticeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, default: "" },
    targetType: { type: String, enum: ["all", "batches"], default: "all" },
    targetBatchIds: { type: [String], default: [] },
  },
  { timestamps: true },
);

module.exports = model("Notice", noticeSchema);
