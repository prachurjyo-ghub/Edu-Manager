const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const portalService = require("./portal.service");

const dashboard = asyncHandler(async (req, res) => {
  const data = await portalService.getDashboard(req.user);
  sendSuccess(res, { data });
});

const profile = asyncHandler(async (req, res) => {
  const data = await portalService.getProfile(req.user);
  sendSuccess(res, { data });
});

const attendance = asyncHandler(async (req, res) => {
  const data = await portalService.getAttendanceHistory(req.user, {
    from: req.query.from,
    to: req.query.to,
  });
  sendSuccess(res, { data });
});

const fees = asyncHandler(async (req, res) => {
  const data = await portalService.getFees(req.user);
  sendSuccess(res, { data });
});

const results = asyncHandler(async (req, res) => {
  const data = await portalService.getResults(req.user);
  sendSuccess(res, { data });
});

const notices = asyncHandler(async (req, res) => {
  const data = await portalService.getNotices(req.user);
  sendSuccess(res, { data });
});

const changePassword = asyncHandler(async (req, res) => {
  const data = await portalService.changePassword(req.user, req.body);
  sendSuccess(res, { message: "Password updated", data });
});

module.exports = {
  dashboard,
  profile,
  attendance,
  fees,
  results,
  notices,
  changePassword,
};
