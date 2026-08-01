const { Schema, model } = require("mongoose");

const studentSchema = new Schema(
  {
    studentId: { type: String, unique: true, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: "", trim: true },
    guardianName: { type: String, default: "" },
    guardianEmail: { type: String, default: "", trim: true, lowercase: true },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    grade: { type: String, default: "" },
    admissionDate: { type: String, default: "" },
    batchId: { type: String, default: "" },
    batchName: { type: String, default: "" },
    monthlyFee: { type: Number, default: 0 },
    email: { type: String, default: "", trim: true, lowercase: true },
    loginEnabled: { type: Boolean, default: false },
    passwordHash: { type: String, default: "", select: false },
    status: { type: String, default: "Active" },
  },
  { timestamps: true },
);

studentSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = model("Student", studentSchema);
