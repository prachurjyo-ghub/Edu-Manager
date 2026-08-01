const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const studentsService = require("./students.service");

const list = asyncHandler(async (req, res) => {
  const students = await studentsService.listStudents({
    status: req.query.status,
    batchId: req.query.batchId,
    q: req.query.q,
  });
  sendSuccess(res, { data: { students } });
});

const getOne = asyncHandler(async (req, res) => {
  const student = await studentsService.getStudent(req.params.id);
  sendSuccess(res, { data: { student } });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.firstName) throw new ApiError(400, "First name is required");
  const student = await studentsService.createStudent(req.body);
  sendSuccess(res, { statusCode: 201, message: "Student created", data: { student } });
});

const update = asyncHandler(async (req, res) => {
  const student = await studentsService.updateStudent(req.params.id, req.body);
  sendSuccess(res, { message: "Student updated", data: { student } });
});

const remove = asyncHandler(async (req, res) => {
  await studentsService.deleteStudent(req.params.id);
  sendSuccess(res, { message: "Student deleted" });
});

module.exports = { list, getOne, create, update, remove };
