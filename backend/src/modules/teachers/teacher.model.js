const bcrypt = require("bcryptjs");
const { Schema, model } = require("mongoose");
const {
  PERMISSION_KEYS,
  emptyPermissions,
  resolveTeacherPermissions,
} = require("../../config/permissions");

const permissionsSchema = Object.fromEntries(
  PERMISSION_KEYS.map((key) => [key, { type: Boolean, default: false }]),
);

const teacherSchema = new Schema(
  {
    teacherId: { type: String, unique: true, required: true },
    name: { type: String, required: true, trim: true },
    dob: { type: String, default: "" },
    gender: { type: String, default: "" },
    phone: { type: String, default: "", trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    address: { type: String, default: "" },
    subject: { type: String, default: "" },
    qualification: { type: String, default: "" },
    experience: { type: String, default: "" },
    joinDate: { type: String, default: "" },
    salary: { type: Number, default: 0 },
    username: { type: String, default: "" },
    role: { type: String, default: "teacher" },
    status: { type: String, default: "Active" },
    isActive: { type: Boolean, default: true },
    permissions: {
      type: new Schema(permissionsSchema, { _id: false }),
      default: () => resolveTeacherPermissions(),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        if (!ret.permissions) ret.permissions = emptyPermissions();
        return ret;
      },
    },
  },
);

teacherSchema.methods.setPassword = function setPassword(plainPassword) {
  this._password = String(plainPassword);
};

teacherSchema.pre("validate", async function hashPassword() {
  if (!this._password) return;
  this.passwordHash = await bcrypt.hash(this._password, 10);
  this._password = undefined;
});

module.exports = model("Teacher", teacherSchema);
