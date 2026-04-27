import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../api/auth";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "employee",
    name: "",
    emp_id: "",
    salary: "",
    location: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    // ✅ VALIDATION (NEW)
    if (form.role === "employee") {
      if (
        !form.name ||
        !form.emp_id ||
        !form.salary ||
        !form.location
      ) {
        alert("All employee fields are required");
        return;
      }
    }

    try {
      const payload = {
        email: form.email,
        password: form.password,
        role: form.role,
      };

      if (form.role === "employee") {
        payload.name = form.name;
        payload.emp_id = form.emp_id;
        payload.salary = Number(form.salary);
        payload.location = form.location;
      }

      const res = await registerUser(payload);

      alert(res.data.message || "Registered successfully");
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.detail || "Register failed");
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleRegister}>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Join and get started</p>

        <input
          name="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          style={styles.input}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          style={styles.input}
          required
        />

        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          style={styles.input}
        >
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>

        {/* Employee Fields */}
        {form.role === "employee" && (
          <>
            <input
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              style={styles.input}
            />

            <input
              name="emp_id"
              placeholder="Employee ID"
              value={form.emp_id}
              onChange={handleChange}
              style={styles.input}
            />

            <input
              name="salary"
              type="number"
              placeholder="Salary"
              value={form.salary}
              onChange={handleChange}
              style={styles.input}
            />

            <input
              name="location"
              placeholder="Location"
              value={form.location}
              onChange={handleChange}
              style={styles.input}
            />
          </>
        )}

        <button type="submit" style={styles.button}>
          Register
        </button>

        <p style={styles.footerText}>
          Already have an account?{" "}
          <span onClick={() => navigate("/")} style={styles.link}>
            Login
          </span>
        </p>
      </form>
    </div>
  );
}

/* 🎨 STYLES (UNCHANGED) */
const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(to right, #eef2f3, #dfe9f3)"
  },

  card: {
    padding: "35px",
    background: "#ffffff",
    borderRadius: "12px",
    width: "360px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    textAlign: "center"
  },

  title: { marginBottom: "5px" },

  subtitle: {
    fontSize: "14px",
    color: "#777",
    marginBottom: "20px"
  },

  input: {
    width: "100%",
    margin: "10px 0",
    padding: "12px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    outline: "none",
    fontSize: "14px"
  },

  button: {
    width: "100%",
    padding: "12px",
    background: "#111",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "10px",
    fontWeight: "bold"
  },

  footerText: {
    marginTop: "15px",
    fontSize: "14px"
  },

  link: {
    color: "#007bff",
    cursor: "pointer",
    fontWeight: "bold"
  }
};

export default Register;