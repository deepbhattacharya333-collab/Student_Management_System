import { useState } from "react";

const API_URL = "https://student-management-system-ibi0.onrender.com/api/auth";

function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const endpoint = isRegister ? `${API_URL}/register` : `${API_URL}/login`;
    const body = isRegister
      ? { name, email, password, role }
      : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Something went wrong.");
        return;
      }

      if (isRegister) {
        setSuccess("Account registered! Please log in.");
        setIsRegister(false);
        setPassword("");
      } else {
        onLogin(data.token, data.user);
      }
    } catch (err) {
      setError("Could not connect to the backend server.");
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Student Management System</h1>
        <h2>{isRegister ? "Register" : "Login"}</h2>

        {error && <p className="msg error">{error}</p>}
        {success && <p className="msg success">{success}</p>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="student">Student (View Only)</option>
                <option value="admin">Admin (Full Access)</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn primary full-width">
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        <p className="switch-text">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setSuccess("");
            }}
          >
            {isRegister ? "Login here" : "Register here"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthForm;
