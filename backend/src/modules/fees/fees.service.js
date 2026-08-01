const ApiError = require("../../utils/ApiError");
const Fee = require("./fee.model");
const Student = require("../students/student.model");

function getSearchRegex(value) {
  const normalized = String(value || "").trim().slice(0, 80);
  return normalized ? new RegExp(normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
}

async function listFees({ status, studentId, q } = {}) {
  const filter = {};
  if (status === "due") filter.due = { $gt: 0 };
  if (status === "paid") filter.due = 0;
  if (studentId) filter.studentId = studentId;
  const searchRegex = getSearchRegex(q);
  if (searchRegex) {
    filter.$or = [
      { studentName: searchRegex },
      { studentId: searchRegex },
      { month: searchRegex },
    ];
  }
  return Fee.find(filter).sort({ paidAt: -1 });
}

async function getFee(id) {
  const fee = await Fee.findById(id);
  if (!fee) throw new ApiError(404, "Fee record not found");
  return fee;
}

async function collectFee(payload) {
  const student = await Student.findById(payload.studentId);
  if (!student && !payload.studentName) {
    throw new ApiError(404, "Student not found");
  }

  const payable = Number(payload.payable) || Number(student?.monthlyFee) || 0;
  const paid = Number(payload.paid) || 0;
  const due = Math.max(payable - paid, 0);

  return Fee.create({
    studentId: student?._id?.toString() || payload.studentId,
    studentName:
      payload.studentName ||
      `${student.firstName} ${student.lastName}`.trim(),
    month: payload.month || "",
    monthKey: payload.monthKey || "",
    payable,
    paid,
    due,
    method: payload.method || "",
    paidBy: payload.paidBy || "",
    notes: payload.notes || "",
    status: due === 0 ? "Paid" : "Partial",
    paidAt: new Date(),
  });
}

async function getDueSummary() {
  const students = await Student.find({ status: "Active" });
  const fees = await Fee.find().sort({ paidAt: -1 });

  const paidByStudentMonth = new Map();
  fees.forEach((fee) => {
    const key = `${fee.studentId}:${fee.monthKey || fee.month}`;
    const prev = paidByStudentMonth.get(key) || 0;
    paidByStudentMonth.set(key, prev + fee.paid);
  });

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });

  const dueList = students
    .map((student) => {
      const key = `${student._id.toString()}:${monthKey}`;
      const paid = paidByStudentMonth.get(key) || 0;
      const payable = student.monthlyFee || 0;
      const due = Math.max(payable - paid, 0);
      return {
        studentId: student._id.toString(),
        studentCode: student.studentId,
        studentName: `${student.firstName} ${student.lastName}`.trim(),
        batchName: student.batchName,
        month: monthLabel,
        monthKey,
        payable,
        paid,
        due,
        status: due === 0 ? "Paid" : due < payable ? "Partial" : "Due",
      };
    })
    .filter((row) => row.due > 0);

  return { dueList, payments: fees };
}

module.exports = {
  listFees,
  getFee,
  collectFee,
  getDueSummary,
};
