const bcrypt = require("bcryptjs");
const Attendance = require("../attendance/attendance.model");
const Fee = require("../fees/fee.model");
const Exam = require("../exams/exam.model");
const Result = require("../results/result.model");
const Notice = require("../notices/notice.model");
const Batch = require("../batches/batch.model");
const authService = require("../auth/auth.service");
const ApiError = require("../../utils/ApiError");

function studentKey(student) {
  return student._id.toString();
}

async function getDashboard(student) {
  const id = studentKey(student);
  const [attendanceDocs, fees, results, notices, batch] = await Promise.all([
    student.batchId
      ? Attendance.find({ batchId: student.batchId }).sort({ date: -1 }).limit(60)
      : Promise.resolve([]),
    Fee.find({ studentId: id }).sort({ paidAt: -1 }),
    Result.find({ "results.studentId": id }).sort({ savedAt: -1 }).limit(20),
    Notice.find({
      $or: [
        { targetType: "all" },
        ...(student.batchId
          ? [{ targetType: "batches", targetBatchIds: student.batchId }]
          : []),
      ],
    })
      .sort({ createdAt: -1 })
      .limit(5),
    student.batchId ? Batch.findById(student.batchId) : null,
  ]);

  const myAttendance = [];
  let present = 0;
  let late = 0;
  let absent = 0;

  for (const doc of attendanceDocs) {
    const record = (doc.records || []).find((r) => String(r.studentId) === id);
    if (!record) continue;
    myAttendance.push({
      date: doc.date,
      status: record.status,
      batchId: doc.batchId,
    });
    if (record.status === "present") present += 1;
    else if (record.status === "late") late += 1;
    else if (record.status === "absent") absent += 1;
  }

  const totalMarked = present + late + absent;
  const attendanceRate =
    totalMarked > 0 ? Math.round(((present + late) / totalMarked) * 100) : null;

  const totalPaid = fees.reduce((sum, f) => sum + (Number(f.paid) || 0), 0);
  const totalDue = fees.reduce((sum, f) => sum + (Number(f.due) || 0), 0);

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });
  const paidThisMonth = fees
    .filter((f) => (f.monthKey || "") === monthKey)
    .reduce((sum, f) => sum + (Number(f.paid) || 0), 0);
  const monthlyFee = Number(student.monthlyFee) || 0;
  const currentMonthDue = Math.max(monthlyFee - paidThisMonth, 0);

  const recentResults = [];
  for (const doc of results) {
    const entry = (doc.results || []).find((r) => String(r.studentId) === id);
    if (!entry) continue;
    recentResults.push({
      examId: doc.examId,
      examName: doc.examName,
      subject: doc.subject,
      fullMarks: doc.fullMarks,
      marks: entry.marks,
      grade: entry.grade,
      status: entry.status,
      savedAt: doc.savedAt,
    });
  }

  return {
    student: authService.toStudentUser(student),
    batch: batch
      ? {
          id: batch._id.toString(),
          name: batch.name,
          subject: batch.subject,
          teacher: batch.teacher,
          room: batch.room,
          days: batch.days || [],
          startTime: batch.startTime,
          endTime: batch.endTime,
          status: batch.status,
        }
      : student.batchName
        ? { id: student.batchId || "", name: student.batchName }
        : null,
    stats: {
      attendanceRate,
      present,
      late,
      absent,
      totalMarked,
      totalPaid,
      totalDue,
      monthlyFee,
      currentMonthDue,
      currentMonth: monthLabel,
      examsTaken: recentResults.length,
      noticesCount: notices.length,
    },
    recentAttendance: myAttendance.slice(0, 8),
    recentFees: fees.slice(0, 5),
    recentResults: recentResults.slice(0, 5),
    recentNotices: notices,
  };
}

async function getAttendanceHistory(student, { from, to } = {}) {
  const id = studentKey(student);
  if (!student.batchId) {
    return { records: [], summary: { present: 0, late: 0, absent: 0, total: 0, rate: null } };
  }

  const filter = { batchId: student.batchId };
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  }

  const docs = await Attendance.find(filter).sort({ date: -1 });
  const records = [];
  let present = 0;
  let late = 0;
  let absent = 0;

  for (const doc of docs) {
    const record = (doc.records || []).find((r) => String(r.studentId) === id);
    if (!record) continue;
    records.push({
      date: doc.date,
      status: record.status,
      studentName: record.studentName,
    });
    if (record.status === "present") present += 1;
    else if (record.status === "late") late += 1;
    else if (record.status === "absent") absent += 1;
  }

  const total = present + late + absent;
  return {
    records,
    summary: {
      present,
      late,
      absent,
      total,
      rate: total > 0 ? Math.round(((present + late) / total) * 100) : null,
    },
  };
}

async function getFees(student) {
  const id = studentKey(student);
  const fees = await Fee.find({ studentId: id }).sort({ paidAt: -1 });

  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = now.toLocaleString("en-US", { month: "long", year: "numeric" });
  const paidThisMonth = fees
    .filter((f) => (f.monthKey || "") === monthKey)
    .reduce((sum, f) => sum + (Number(f.paid) || 0), 0);
  const monthlyFee = Number(student.monthlyFee) || 0;

  return {
    payments: fees,
    summary: {
      monthlyFee,
      currentMonth: monthLabel,
      monthKey,
      paidThisMonth,
      dueThisMonth: Math.max(monthlyFee - paidThisMonth, 0),
      totalPaid: fees.reduce((sum, f) => sum + (Number(f.paid) || 0), 0),
      totalDue: fees.reduce((sum, f) => sum + (Number(f.due) || 0), 0),
      paymentCount: fees.length,
    },
  };
}

async function getResults(student) {
  const id = studentKey(student);
  const results = await Result.find({ "results.studentId": id }).sort({ savedAt: -1 });
  const examIds = results.map((r) => r.examId).filter(Boolean);
  const exams = examIds.length
    ? await Exam.find({ _id: { $in: examIds } })
    : [];
  const examMap = new Map(exams.map((e) => [e._id.toString(), e]));

  const rows = [];
  for (const doc of results) {
    const entry = (doc.results || []).find((r) => String(r.studentId) === id);
    if (!entry) continue;
    const exam = examMap.get(String(doc.examId));
    rows.push({
      examId: doc.examId,
      examName: doc.examName || exam?.name || "Exam",
      subject: doc.subject || exam?.subject || "",
      date: exam?.date || "",
      fullMarks: doc.fullMarks || exam?.fullMarks || 100,
      passMarks: doc.passMarks || exam?.passMarks || 40,
      marks: entry.marks,
      grade: entry.grade,
      status: entry.status,
      remarks: entry.remarks || "",
      savedAt: doc.savedAt,
    });
  }

  const passed = rows.filter((r) => r.status === "Pass").length;
  const failed = rows.filter((r) => r.status === "Fail").length;
  const avgMarks =
    rows.length > 0
      ? Math.round(rows.reduce((sum, r) => sum + (Number(r.marks) || 0), 0) / rows.length)
      : null;

  return {
    results: rows,
    summary: {
      total: rows.length,
      passed,
      failed,
      averageMarks: avgMarks,
    },
  };
}

async function getNotices(student) {
  const filter = {
    $or: [{ targetType: "all" }],
  };
  if (student.batchId) {
    filter.$or.push({
      targetType: "batches",
      targetBatchIds: student.batchId,
    });
  }
  const notices = await Notice.find(filter).sort({ createdAt: -1 });
  return { notices };
}

async function getProfile(student) {
  let batch = null;
  if (student.batchId) {
    batch = await Batch.findById(student.batchId);
  }
  return {
    student: authService.toStudentUser(student),
    batch: batch
      ? {
          id: batch._id.toString(),
          name: batch.name,
          subject: batch.subject,
          teacher: batch.teacher,
          room: batch.room,
          days: batch.days || [],
          startTime: batch.startTime,
          endTime: batch.endTime,
          status: batch.status,
        }
      : null,
  };
}

async function changePassword(student, { currentPassword, newPassword }) {
  const fresh = await student.constructor.findById(student._id).select("+passwordHash");
  if (!fresh) throw new ApiError(404, "Student not found");

  const current = String(currentPassword || "");
  const next = String(newPassword || "");
  if (!current || !next) {
    throw new ApiError(400, "Current and new password are required");
  }
  if (next.length < 8) {
    throw new ApiError(400, "New password must be at least 8 characters");
  }

  const isLegacyHash = !/^\$2[aby]\$\d{2}\$/.test(String(fresh.passwordHash || ""));
  const matches = isLegacyHash
    ? authService.hashLegacyStudentPassword(current) === fresh.passwordHash
    : await bcrypt.compare(current, fresh.passwordHash);

  if (!matches) {
    throw new ApiError(400, "Current password is incorrect");
  }

  fresh.passwordHash = await authService.hashStudentPassword(next);
  await fresh.save();
  return { updated: true };
}

module.exports = {
  getDashboard,
  getAttendanceHistory,
  getFees,
  getResults,
  getNotices,
  getProfile,
  changePassword,
};
