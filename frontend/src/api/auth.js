import axios from "axios";

const API = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API,
});

// 🔐 Attach token ALWAYS
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ================= AUTH =================

export const registerUser = (data) => api.post("/register", data);

export const loginUser = async (data) => {
  const res = await api.post("/login", data);

  // ✅ SAVE TOKEN HERE (IMPORTANT FIX)
  localStorage.setItem("token", res.data.access_token);
  localStorage.setItem("role", res.data.role);

  return res.data;
};

export const logoutUser = () => {
  localStorage.clear();
};

// ================= EMPLOYEE =================

export const getEmployees = () => api.get("/employees");

export const updateEmployee = (id, data) =>
  api.put(`/employees/${id}`, data);

export const deleteEmployee = (id) =>
  api.delete(`/employees/${id}`);