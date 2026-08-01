const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const teachersService = require("./teachers.service");

const list = asyncHandler(async (req, res) => {
  const teachers = await teachersService.listTeachers({
    status: req.query.status,
    q: req.query.q,
  });
  sendSuccess(res, { data: { teachers } });
});

const getOne = asyncHandler(async (req, res) => {
  const teacher = await teachersService.getTeacher(req.params.id);
  sendSuccess(res, { data: { teacher } });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.name) throw new ApiError(400, "Name is required");
  const teacher = await teachersService.createTeacher(req.body);
  sendSuccess(res, { statusCode: 201, message: "Teacher created", data: { teacher } });
});

const update = asyncHandler(async (req, res) => {
  const teacher = await teachersService.updateTeacher(req.params.id, req.body);
  sendSuccess(res, { message: "Teacher updated", data: { teacher } });
});

const remove = asyncHandler(async (req, res) => {
  await teachersService.deleteTeacher(req.params.id);
  sendSuccess(res, { message: "Teacher deleted" });
});

module.exports = { list, getOne, create, update, remove };
