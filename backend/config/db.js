const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Fail fast when Mongo isn't reachable (avoid 10s+ buffered queries during dev)
    mongoose.set("bufferCommands", false);
    mongoose.set("bufferTimeoutMS", 0);

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    return false;
  }
  return true;
};

module.exports = connectDB;
