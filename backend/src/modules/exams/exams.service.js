const ApiError = require("../../utils/ApiError");
const Exam = require("./exam.model");
const Result = require("../results/result.model");

function getSearchRegex(value) {
  const normalized = String(value || "").trim().slice(0, 80);
  return normalized ? new RegExp(normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
}

function calcGrade(marks, fullMarks) {
  const pct = fullMarks > 0 ? (marks / fullMarks) * 100 : 0;
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "A-";
  if (pct >= 50) return "B";
  if (pct >= 40) return "C";
  return "F";
}

async function listExams({ status, batchId, q } = {}) {
  const filter = {};
  if (status && status !== "all") filter.status = status;
  if (batchId) filter.batchId = batchId;
  const searchRegex = getSearchRegex(q);
  if (searchRegex) {
    filter.$or = [
      { name: searchRegex },
      { subject: searchRegex },
      { batch: searchRegex },
    ];
  }
  return Exam.find(filter).sort({ date: 1, createdAt: -1 });
}

async function getExam(id) {
  const exam = await Exam.findById(id);
  if (!exam) throw new ApiError(404, "Exam not found");
  return exam;
}

async function createExam(payload) {
  return Exam.create({
    name: payload.name,
    batchId: payload.batchId || "",
    batch: payload.batch || "",
    subject: payload.subject || "",
    date: payload.date || "",
    startTime: payload.startTime || "",
    endTime: payload.endTime || "",
    fullMarks: Number(payload.fullMarks) || 100,
    passMarks: Number(payload.passMarks) || 40,
    instructions: payload.instructions || "",
    status: payload.status || "Upcoming",
  });
}

async function updateExam(id, payload) {
  const exam = await getExam(id);
  const fields = [
    "name",
    "batchId",
    "batch",
    "subject",
    "date",
    "startTime",
    "endTime",
    "instructions",
    "status",
  ];
  fields.forEach((key) => {
    if (payload[key] !== undefined) exam[key] = payload[key];
  });
  if (payload.fullMarks !== undefined) exam.fullMarks = Number(payload.fullMarks) || 100;
  if (payload.passMarks !== undefined) exam.passMarks = Number(payload.passMarks) || 40;
  await exam.save();
  return exam;
}

async function deleteExam(id) {
  const exam = await getExam(id);
  await Result.deleteOne({ examId: exam._id.toString() });
  await exam.deleteOne();
  return exam;
}

async function getResults(examId) {
  return Result.findOne({ examId });
}

async function saveResults(examId, payload) {
  const exam = await getExam(examId);
  const fullMarks = exam.fullMarks || 100;
  const passMarks = exam.passMarks || 40;
  const results = (payload.results || []).map((row) => {
    const marks = Number(row.marks) || 0;
    return {
      studentId: row.studentId,
      studentName: row.studentName || "",
      marks,
      remarks: row.remarks || "",
      grade: calcGrade(marks, fullMarks),
      status: marks >= passMarks ? "Pass" : "Fail",
    };
  });

  const doc = await Result.findOneAndUpdate(
    { examId },
    {
      examId,
      examName: exam.name,
      batchId: exam.batchId,
      subject: exam.subject,
      fullMarks,
      passMarks,
      results,
      savedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  exam.status = "Completed";
  await exam.save();

  return doc;
}

module.exports = {
  listExams,
  getExam,
  createExam,
  updateExam,
  deleteExam,
  getResults,
  saveResults,
};
