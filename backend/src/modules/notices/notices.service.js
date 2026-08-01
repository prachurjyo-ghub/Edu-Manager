const ApiError = require("../../utils/ApiError");
const Notice = require("./notice.model");

async function listNotices() {
  return Notice.find().sort({ createdAt: -1 });
}

async function getNotice(id) {
  const notice = await Notice.findById(id);
  if (!notice) throw new ApiError(404, "Notice not found");
  return notice;
}

async function createNotice(payload) {
  if (!payload.title) throw new ApiError(400, "Title is required");
  return Notice.create({
    title: payload.title,
    body: payload.body || "",
    targetType: payload.targetType === "batches" ? "batches" : "all",
    targetBatchIds: Array.isArray(payload.targetBatchIds) ? payload.targetBatchIds : [],
  });
}

async function deleteNotice(id) {
  const notice = await getNotice(id);
  await notice.deleteOne();
  return notice;
}

module.exports = {
  listNotices,
  getNotice,
  createNotice,
  deleteNotice,
};
