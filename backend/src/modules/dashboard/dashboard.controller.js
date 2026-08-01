const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const dashboardService = require("./dashboard.service");

const getDashboard = asyncHandler(async (_req, res) => {
  const data = await dashboardService.getDashboard();
  sendSuccess(res, { data });
});

module.exports = { getDashboard };
