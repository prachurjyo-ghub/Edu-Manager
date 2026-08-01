const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");

const getHealth = asyncHandler(async (_req, res) => {
  sendSuccess(res, {
    message: "EduManager API is healthy",
    data: { status: "ok", timestamp: new Date().toISOString() },
  });
});

module.exports = { getHealth };
