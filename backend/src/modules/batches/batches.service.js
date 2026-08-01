const ApiError = require("../../utils/ApiError");
const Batch = require("./batch.model");

function getSearchRegex(value) {
  const normalized = String(value || "").trim().slice(0, 80);
  return normalized ? new RegExp(normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") : null;
}

async function listBatches({ status, q } = {}) {
  const filter = {};
  if (status && status !== "all") filter.status = status;
  const searchRegex = getSearchRegex(q);
  if (searchRegex) {
    filter.$or = [
      { name: searchRegex },
      { subject: searchRegex },
      { teacher: searchRegex },
    ];
  }
  return Batch.find(filter).sort({ createdAt: -1 });
}

async function getBatch(id) {
  const batch = await Batch.findById(id);
  if (!batch) throw new ApiError(404, "Batch not found");
  return batch;
}

async function createBatch(payload) {
  return Batch.create({
    name: payload.name,
    subject: payload.subject || "",
    teacherId: payload.teacherId || "",
    teacher: payload.teacher || "",
    room: payload.room || "",
    days: Array.isArray(payload.days) ? payload.days : [],
    startTime: payload.startTime || "",
    endTime: payload.endTime || "",
    maxStudents: Number(payload.maxStudents) || 0,
    monthlyFee: Number(payload.monthlyFee) || 0,
    status: payload.status || "Active",
  });
}

async function updateBatch(id, payload) {
  const batch = await getBatch(id);
  const fields = [
    "name",
    "subject",
    "teacherId",
    "teacher",
    "room",
    "startTime",
    "endTime",
    "status",
  ];
  fields.forEach((key) => {
    if (payload[key] !== undefined) batch[key] = payload[key];
  });
  if (payload.days !== undefined) batch.days = Array.isArray(payload.days) ? payload.days : [];
  if (payload.maxStudents !== undefined) batch.maxStudents = Number(payload.maxStudents) || 0;
  if (payload.monthlyFee !== undefined) batch.monthlyFee = Number(payload.monthlyFee) || 0;
  await batch.save();
  return batch;
}

async function deleteBatch(id) {
  const batch = await getBatch(id);
  await batch.deleteOne();
  return batch;
}

module.exports = {
  listBatches,
  getBatch,
  createBatch,
  updateBatch,
  deleteBatch,
};
