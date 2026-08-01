const ApiError = require("../../utils/ApiError");
const Attendance = require("./attendance.model");

async function getAttendance({ batchId, date }) {
  if (!batchId || !date) throw new ApiError(400, "batchId and date are required");
  return Attendance.findOne({ batchId, date });
}

async function saveAttendance({ batchId, date, records }) {
  if (!batchId || !date) throw new ApiError(400, "batchId and date are required");
  const doc = await Attendance.findOneAndUpdate(
    { batchId, date },
    {
      batchId,
      date,
      records: Array.isArray(records) ? records : [],
      savedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  return doc;
}

async function listAttendance({ batchId, from, to } = {}) {
  const filter = {};
  if (batchId) filter.batchId = batchId;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = from;
    if (to) filter.date.$lte = to;
  }
  return Attendance.find(filter).sort({ date: -1 });
}

module.exports = {
  getAttendance,
  saveAttendance,
  listAttendance,
};
