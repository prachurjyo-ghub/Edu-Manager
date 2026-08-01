const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const feesService = require("./fees.service");

const list = asyncHandler(async (req, res) => {
  const fees = await feesService.listFees({
    status: req.query.status,
    studentId: req.query.studentId,
    q: req.query.q,
  });
  sendSuccess(res, { data: { fees } });
});

const summary = asyncHandler(async (_req, res) => {
  const data = await feesService.getDueSummary();
  sendSuccess(res, { data });
});

const getOne = asyncHandler(async (req, res) => {
  const fee = await feesService.getFee(req.params.id);
  sendSuccess(res, { data: { fee } });
});

const collect = asyncHandler(async (req, res) => {
  if (!req.body.studentId) throw new ApiError(400, "studentId is required");
  const fee = await feesService.collectFee(req.body);
  sendSuccess(res, { statusCode: 201, message: "Fee collected", data: { fee } });
});

module.exports = { list, summary, getOne, collect };
