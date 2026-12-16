import { useEffect, useState } from "react";

const API_URL = "https://student-management-system-ibi0.onrender.com/api/students";

const emptyForm = {
  name: "",
  email: "",
  age: "",
  marks: "",
  city: "",
  department: "",
};

function Dashboard({ user, token, onLogout }) {
  const isAdmin = user.role === "admin";

  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Filter & sort states
  const [city, setCity] = useState("");
  const [department, setDepartment] = useState("");
  const [minMarks, setMinMarks] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [sort, setSort] = useState("");

  // Add / Edit form states (Admin only)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  async function fetchStudents(customFilters) {
    setError("");
    const filters = customFilters || {
      city,
      department,
      minMarks,
      minAge,
      maxAge,
      sort,
    };

    const params = new URLSearchParams();
    if (filters.city) params.append("city", filters.city);
    if (filters.department) params.append("department", filters.department);
    if (filters.minMarks !== "") params.append("minMarks", filters.minMarks);
    if (filters.minAge !== "") params.append("minAge", filters.minAge);
    if (filters.maxAge !== "") params.append("maxAge", filters.maxAge);
    if (filters.sort) params.append("sort", filters.sort);

    const query = params.toString() ? `?${params.toString()}` : "";

    try {
      const res = await fetch(`${API_URL}${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (res.status === 401) {
        onLogout();
        return;
      }

      if (!res.ok) {
        setError(data.message || "Failed to fetch students.");
        return;
      }

      setStudents(data.students || []);
    } catch (err) {
      setError("Could not load students from the server.");
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  function handleFilterSubmit(e) {
    e.preventDefault();
    fetchStudents();
  }

  function handleResetFilters() {
    setCity("");
    setDepartment("");
    setMinMarks("");
    setMinAge("");
    setMaxAge("");
    setSort("");
    fetchStudents({
      city: "",
      department: "",
      minMarks: "",
      minAge: "",
      maxAge: "",
      sort: "",
    });
  }

  async function handleViewStudent(id) {
    setError("");
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not load student details.");
        return;
      }
      setSelectedStudent(data);
    } catch (err) {
      setError("Could not connect to server.");
    }
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  function openEditForm(student) {
    setEditingId(student._id);
    setFormData({
      name: student.name,
      email: student.email,
      age: student.age,
      marks: student.marks,
      city: student.city,
      department: student.department,
    });
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSaveStudent(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const url = editingId ? `${API_URL}/${editingId}` : API_URL;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age),
          marks: Number(formData.marks),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to save student.");
        return;
      }

      setMessage(
        editingId
          ? "Student updated successfully."
          : "Student added successfully."
      );
      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      setError("Could not connect to server.");
    }
  }

  async function handleDeleteStudent(id) {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    setError("");
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to delete student.");
        return;
      }

      setMessage("Student deleted successfully.");
      if (selectedStudent && selectedStudent._id === id) {
        setSelectedStudent(null);
      }
      fetchStudents();
    } catch (err) {
      setError("Could not connect to server.");
    }
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="navbar">
        <div>
          <h1>Students</h1>
          <p className="subtitle">Student Management System</p>
        </div>
        <div className="user-info">
          <span>{user.email}</span>
          <span className={`role-badge ${user.role}`}>
            {user.role.toUpperCase()}
          </span>
          <button className="btn secondary" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {!isAdmin && (
        <div className="msg info">
          Logged in as Student. You can view and filter records, but only Admin
          can add, edit, or delete students.
        </div>
      )}

      {error && <p className="msg error">{error}</p>}
      {message && <p className="msg success">{message}</p>}

      {/* Filter and Sort Controls */}
      <form className="filter-bar" onSubmit={handleFilterSubmit}>
        <input
          type="text"
          placeholder="City (e.g. Delhi)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <input
          type="text"
          placeholder="Department (e.g. CSE)"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
        <input
          type="number"
          placeholder="Marks >"
          value={minMarks}
          onChange={(e) => setMinMarks(e.target.value)}
        />
        <input
          type="number"
          placeholder="Min Age"
          value={minAge}
          onChange={(e) => setMinAge(e.target.value)}
        />
        <input
          type="number"
          placeholder="Max Age"
          value={maxAge}
          onChange={(e) => setMaxAge(e.target.value)}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort by Marks</option>
          <option value="asc">Marks: Low to High</option>
          <option value="desc">Marks: High to Low</option>
        </select>
        <button type="submit" className="btn primary">
          Filter
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={handleResetFilters}
        >
          Reset
        </button>
        {isAdmin && (
          <button type="button" className="btn success-btn" onClick={openAddForm}>
            + Add New
          </button>
        )}
      </form>

      {/* Admin Add/Edit Student Form */}
      {isAdmin && showForm && (
        <div className="card form-card">
          <h3>{editingId ? "Update Student" : "Add New Student"}</h3>
          <form className="student-form" onSubmit={handleSaveStudent}>
            <input
              type="text"
              placeholder="Full Name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) =>
                setFormData({ ...formData, age: e.target.value })
              }
              required
            />
            <input
              type="number"
              placeholder="Marks"
              value={formData.marks}
              onChange={(e) =>
                setFormData({ ...formData, marks: e.target.value })
              }
              required
            />
            <input
              type="text"
              placeholder="City"
              value={formData.city}
              onChange={(e) =>
                setFormData({ ...formData, city: e.target.value })
              }
              required
            />
            <input
              type="text"
              placeholder="Department (e.g. CSE)"
              value={formData.department}
              onChange={(e) =>
                setFormData({ ...formData, department: e.target.value })
              }
              required
            />
            <div className="form-actions">
              <button type="submit" className="btn primary">
                {editingId ? "Update" : "Save Student"}
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Selected Student Details Box */}
      {selectedStudent && (
        <div className="card details-card">
          <div className="details-header">
            <h3>Student Details (ID: {selectedStudent._id})</h3>
            <button
              className="btn secondary"
              onClick={() => setSelectedStudent(null)}
            >
              Close
            </button>
          </div>
          <p>
            <strong>Name:</strong> {selectedStudent.name} |{" "}
            <strong>Email:</strong> {selectedStudent.email} |{" "}
            <strong>Age:</strong> {selectedStudent.age} |{" "}
            <strong>Marks:</strong> {selectedStudent.marks} |{" "}
            <strong>City:</strong> {selectedStudent.city} |{" "}
            <strong>Department:</strong> {selectedStudent.department}
          </p>
        </div>
      )}

      {/* Students Table */}
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th>Marks</th>
              <th>City</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-row">
                  No student records found.
                </td>
              </tr>
            ) : (
              students.map((student, index) => (
                <tr key={student._id}>
                  <td>{index + 1}</td>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.age}</td>
                  <td>{student.marks}</td>
                  <td>{student.city}</td>
                  <td>{student.department}</td>
                  <td className="action-btns">
                    <button
                      className="btn small secondary"
                      onClick={() => handleViewStudent(student._id)}
                    >
                      View
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          className="btn small primary"
                          onClick={() => openEditForm(student)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn small danger"
                          onClick={() => handleDeleteStudent(student._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
