const mongoose = require("mongoose");

async function connectDB() {
  const mongoURI =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/student_management";

  try {
    await mongoose.connect(mongoURI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
