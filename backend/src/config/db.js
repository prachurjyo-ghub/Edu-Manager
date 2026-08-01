const mongoose = require("mongoose");
const env = require("./env");

async function connectDB() {
  const uri = env.mongodbUri();

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 30000,
    family: 4,
  });

  console.log("MongoDB connected");
}

module.exports = connectDB;
