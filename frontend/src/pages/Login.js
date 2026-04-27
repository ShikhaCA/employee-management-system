import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser({
        email,
        password,
      });

      // ✅ IMPORTANT FIX
      localStorage.setItem("token", res.access_token);
      localStorage.setItem("role", res.role);

      // ✅ Redirect to dashboard
      navigate("/dashboard");

    } catch (err) {
      alert(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div style={styles.container}>
      <form style={styles.card} onSubmit={handleLogin}>
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to your account</p>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={styles.input}
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        <button style={styles.button}>Login</button>

        <p style={styles.footerText}>
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            style={styles.link}
          >
            Register
          </span>
        </p>
      </form>
    </div>
  );
}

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
    width: "340px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    textAlign: "center"
  },

  title: {
    marginBottom: "5px"
  },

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

export default Login;