const asyncHandler = require("../../utils/asyncHandler");
const { sendSuccess } = require("../../utils/response");
const ApiError = require("../../utils/ApiError");
const batchesService = require("./batches.service");

const list = asyncHandler(async (req, res) => {
  const batches = await batchesService.listBatches({
    status: req.query.status,
    q: req.query.q,
  });
  sendSuccess(res, { data: { batches } });
});

const getOne = asyncHandler(async (req, res) => {
  const batch = await batchesService.getBatch(req.params.id);
  sendSuccess(res, { data: { batch } });
});

const create = asyncHandler(async (req, res) => {
  if (!req.body.name) throw new ApiError(400, "Name is required");
  const batch = await batchesService.createBatch(req.body);
  sendSuccess(res, { statusCode: 201, message: "Batch created", data: { batch } });
});

const update = asyncHandler(async (req, res) => {
  const batch = await batchesService.updateBatch(req.params.id, req.body);
  sendSuccess(res, { message: "Batch updated", data: { batch } });
});

const remove = asyncHandler(async (req, res) => {
  await batchesService.deleteBatch(req.params.id);
  sendSuccess(res, { message: "Batch deleted" });
});

module.exports = { list, getOne, create, update, remove };
