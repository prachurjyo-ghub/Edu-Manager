const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const examsService = require("./exams.service");

const list = asyncHandler(async (req, res) => {
  const exams = await examsService.listExams({
    status: req.query.status,
    batchId: req.query.batchId,
    q: req.query.q,
  });
  sendSuccess(res, { data: { exams } });
});

const getOne = asyncHandler(async (req, res) => {
  const exam = await examsService.getExam(req.params.id);
  sendSuccess(res, { data: { exam } });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.name) throw new ApiError(400, "Exam name is required");
  const exam = await examsService.createExam(req.body);
  sendSuccess(res, { statusCode: 201, message: "Exam created", data: { exam } });
});

const update = asyncHandler(async (req, res) => {
  const exam = await examsService.updateExam(req.params.id, req.body);
  sendSuccess(res, { message: "Exam updated", data: { exam } });
});

const remove = asyncHandler(async (req, res) => {
  await examsService.deleteExam(req.params.id);
  sendSuccess(res, { message: "Exam deleted" });
});

const getResults = asyncHandler(async (req, res) => {
  const result = await examsService.getResults(req.params.id);
  sendSuccess(res, { data: { result } });
});

const saveResults = asyncHandler(async (req, res) => {
  const result = await examsService.saveResults(req.params.id, req.body);
  sendSuccess(res, { message: "Marks saved", data: { result } });
});

module.exports = { list, getOne, create, update, remove, getResults, saveResults };
