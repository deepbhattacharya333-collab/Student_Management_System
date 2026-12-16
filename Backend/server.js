const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS so the React frontend can talk to this backend
app.use(cors());

// Parse incoming JSON request bodies
app.use(express.json());

// Basic home route
app.get("/", (req, res) => {
  res.json({ message: "Student Management System API is running." });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);

// Connect to MongoDB, then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
