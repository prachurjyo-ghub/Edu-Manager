const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const attendanceService = require("./attendance.service");

const getOne = asyncHandler(async (req, res) => {
  const attendance = await attendanceService.getAttendance({
    batchId: req.query.batchId,
    date: req.query.date,
  });
  sendSuccess(res, { data: { attendance } });
});

const list = asyncHandler(async (req, res) => {
  const attendances = await attendanceService.listAttendance({
    batchId: req.query.batchId,
    from: req.query.from,
    to: req.query.to,
  });
  sendSuccess(res, { data: { attendances } });
});

const save = asyncHandler(async (req, res) => {
  const attendance = await attendanceService.saveAttendance(req.body);
  sendSuccess(res, { message: "Attendance saved", data: { attendance } });
});

module.exports = { getOne, list, save };
