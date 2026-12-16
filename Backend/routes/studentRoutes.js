const express = require("express");
const mongoose = require("mongoose");
const Student = require("../models/Student");
const { verifyToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// POST /api/students - Add a new student (Admin only)
router.post("/", verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, email, age, marks, city, department } = req.body;

    if (
      !name ||
      !email ||
      age === undefined ||
      marks === undefined ||
      !city ||
      !department
    ) {
      return res.status(400).json({
        message: "Please provide name, email, age, marks, city, and department.",
      });
    }

    const parsedAge = Number(age);
    const parsedMarks = Number(marks);
    if (Number.isNaN(parsedAge) || Number.isNaN(parsedMarks)) {
      return res.status(400).json({ message: "Age and marks must be valid numbers." });
    }

    const emailExists = await Student.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return res.status(400).json({ message: "A student with this email already exists." });
    }

    const newStudent = await Student.create({
      name,
      email: email.toLowerCase(),
      age: parsedAge,
      marks: parsedMarks,
      city,
      department,
    });

    res.status(201).json({
      message: "Student added successfully.",
      student: newStudent,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while adding student." });
  }
});

// GET /api/students - Get all students with optional filters and sorting (Admin & Student)
router.get("/", verifyToken, async (req, res) => {
  try {
    const { city, department, minMarks, minAge, maxAge, sort } = req.query;
    const filter = {};

    // Filter by city (case-insensitive)
    if (city) {
      filter.city = new RegExp(`^${escapeRegex(city)}$`, "i");
    }

    // Filter by department (case-insensitive)
    if (department) {
      filter.department = new RegExp(`^${escapeRegex(department)}$`, "i");
    }

    // Filter students whose marks are greater than a specified value
    if (minMarks !== undefined && minMarks !== "") {
      const marksLimit = Number(minMarks);
      if (!Number.isNaN(marksLimit)) {
        filter.marks = { $gt: marksLimit };
      }
    }

    // Filter students within an age range
    if (
      (minAge !== undefined && minAge !== "") ||
      (maxAge !== undefined && maxAge !== "")
    ) {
      filter.age = {};
      if (minAge !== undefined && minAge !== "" && !Number.isNaN(Number(minAge))) {
        filter.age.$gte = Number(minAge);
      }
      if (maxAge !== undefined && maxAge !== "" && !Number.isNaN(Number(maxAge))) {
        filter.age.$lte = Number(maxAge);
      }
      if (Object.keys(filter.age).length === 0) {
        delete filter.age;
      }
    }

    // Sort students by marks (asc or desc)
    const sortOption = {};
    if (sort === "asc") {
      sortOption.marks = 1;
    } else if (sort === "desc") {
      sortOption.marks = -1;
    }

    const students = await Student.find(filter).sort(sortOption);

    res.status(200).json({
      count: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching students." });
  }
});

// GET /api/students/:id - Get a single student by ID (Admin & Student)
router.get("/:id", verifyToken, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: "Server error while fetching student." });
  }
});

// PUT /api/students/:id - Update a student (Admin only)
router.put("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const current = await Student.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: "Student not found." });
    }

    const { name, email, age, marks, city, department } = req.body;

    if (age !== undefined && Number.isNaN(Number(age))) {
      return res.status(400).json({ message: "Age must be a valid number." });
    }
    if (marks !== undefined && Number.isNaN(Number(marks))) {
      return res.status(400).json({ message: "Marks must be a valid number." });
    }

    if (email && email.toLowerCase() !== current.email.toLowerCase()) {
      const duplicate = await Student.findOne({ email: email.toLowerCase() });
      if (duplicate) {
        return res.status(400).json({ message: "Another student already uses this email." });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: name !== undefined ? name : current.name,
        email: email !== undefined ? email.toLowerCase() : current.email,
        age: age !== undefined ? Number(age) : current.age,
        marks: marks !== undefined ? Number(marks) : current.marks,
        city: city !== undefined ? city : current.city,
        department: department !== undefined ? department : current.department,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Student updated successfully.",
      student: updatedStudent,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error while updating student." });
  }
});

// DELETE /api/students/:id - Delete a student (Admin only)
router.delete("/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID." });
    }

    const deleted = await Student.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.status(200).json({ message: "Student deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Server error while deleting student." });
  }
});

module.exports = router;
