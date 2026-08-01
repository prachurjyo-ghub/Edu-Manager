const Student = require("../students/student.model");
const Batch = require("../batches/batch.model");
const Attendance = require("../attendance/attendance.model");
const Exam = require("../exams/exam.model");
const Fee = require("../fees/fee.model");

async function getDashboard() {
  const today = new Date().toISOString().slice(0, 10);

  const [studentCount, activeBatches, todayAttendance, recentStudents, upcomingExams, fees] =
    await Promise.all([
      Student.countDocuments({ status: "Active" }),
      Batch.countDocuments({ status: "Active" }),
      Attendance.find({ date: today }),
      Student.find().sort({ createdAt: -1 }).limit(5),
      Exam.find({ status: "Upcoming" }).sort({ date: 1 }).limit(5),
      Fee.find({ due: { $gt: 0 } }),
    ]);

  let present = 0;
  let totalMarked = 0;
  todayAttendance.forEach((doc) => {
    (doc.records || []).forEach((r) => {
      totalMarked += 1;
      if (r.status === "present" || r.status === "late") present += 1;
    });
  });

  const feesDue = fees.reduce((sum, f) => sum + (f.due || 0), 0);

  return {
    stats: {
      students: studentCount,
      activeBatches,
      attendanceToday: totalMarked ? Math.round((present / totalMarked) * 100) : 0,
      feesDue,
    },
    recentStudents,
    upcomingExams,
  };
}

module.exports = { getDashboard };
