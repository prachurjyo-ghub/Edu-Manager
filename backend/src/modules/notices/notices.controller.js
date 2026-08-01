const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const noticesService = require("./notices.service");

const list = asyncHandler(async (_req, res) => {
  const notices = await noticesService.listNotices();
  sendSuccess(res, { data: { notices } });
});

const getOne = asyncHandler(async (req, res) => {
  const notice = await noticesService.getNotice(req.params.id);
  sendSuccess(res, { data: { notice } });
});

const create = asyncHandler(async (req, res) => {
  const notice = await noticesService.createNotice(req.body);
  sendSuccess(res, { statusCode: 201, message: "Notice posted", data: { notice } });
});

const remove = asyncHandler(async (req, res) => {
  await noticesService.deleteNotice(req.params.id);
  sendSuccess(res, { message: "Notice deleted" });
});

module.exports = { list, getOne, create, remove };
