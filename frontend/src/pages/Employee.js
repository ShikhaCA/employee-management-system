import React, { useEffect, useState } from "react";
import {
  getEmployees,
  updateEmployee,
  deleteEmployee,
  registerUser
} from "../api/auth";
import { useNavigate } from "react-router-dom";

function Employee() {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({});
  const [editId, setEditId] = useState(null);
  const [newEmp, setNewEmp] = useState({});

  const role = localStorage.getItem("role");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/");
    }
  }, [navigate]);

  const fetchEmployees = async () => {
    const res = await getEmployees();
    setEmployees(res.data);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length === 1) {
      setForm(employees[0]);
      setEditId(employees[0].id);
    }
  }, [employees]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleNewChange = (e) => {
    setNewEmp({ ...newEmp, [e.target.name]: e.target.value });
  };

  // ✅ UPDATE FUNCTION (FIXED)
  const save = async () => {
    if (!editId) {
      alert("Select employee to edit");
      return;
    }

    await updateEmployee(editId, form);
    setForm({});
    setEditId(null);
    fetchEmployees();
  };

  const deleteEmp = async (id) => {
    await deleteEmployee(id);
    fetchEmployees();
  };

  const addEmployee = async () => {
    if (!newEmp.name || !newEmp.emp_id || !newEmp.salary || !newEmp.location) {
      alert("Fill all fields");
      return;
    }

    await registerUser({
      email: newEmp.email || `emp${Date.now()}@mail.com`,
      password: "123456",
      role: "employee",
      name: newEmp.name,
      emp_id: newEmp.emp_id,
      salary: Number(newEmp.salary),
      location: newEmp.location
    });

    setNewEmp({});
    fetchEmployees();
  };

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div style={styles.page}>

      {/* NAVBAR */}
      <nav style={styles.navbar}>
        <h3>
          {role === "admin" ? "Admin Dashboard" : "Employee Dashboard"}
        </h3>
        <button style={styles.logoutBtn} onClick={logout}>
          Logout
        </button>
      </nav>

      <div style={styles.container}>

        {/* ✅ EMPLOYEE PROFILE */}
        {role === "employee" && (
          <div style={styles.card}>
            <h3>Your Profile</h3>

            <div style={styles.formGrid}>
              <input name="name" value={form.name || ""} onChange={handleChange} placeholder="Name" style={styles.input} />
              <input name="emp_id" value={form.emp_id || ""} onChange={handleChange} placeholder="Employee ID" style={styles.input} />
              <input name="salary" value={form.salary || ""} onChange={handleChange} placeholder="Salary" style={styles.input} />
              <input name="location" value={form.location || ""} onChange={handleChange} placeholder="Location" style={styles.input} />
            </div>

            <button style={styles.updateBtn} onClick={save}>
              Update
            </button>
          </div>
        )}

        {/* ✅ ADMIN ADD / EDIT */}
        {role === "admin" && (
          <div style={styles.card}>
            <h3>{editId ? "Edit Employee" : "Add Employee"}</h3>

            <div style={styles.formGrid}>
              <input name="name" value={form.name || ""} onChange={handleChange} placeholder="Name" style={styles.input} />
              <input name="emp_id" value={form.emp_id || ""} onChange={handleChange} placeholder="ID" style={styles.input} />
              <input name="salary" value={form.salary || ""} onChange={handleChange} placeholder="Salary" style={styles.input} />
              <input name="location" value={form.location || ""} onChange={handleChange} placeholder="Location" style={styles.input} />
            </div>

            <button style={styles.updateBtn} onClick={save}>
              {editId ? "Update Employee" : "Select to Edit"}
            </button>
          </div>
        )}

        {/* ✅ ADMIN TABLE */}
        {role === "admin" && (
          <div style={styles.card}>
            <h3>Employee List</h3>

            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeader}>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Salary</th>
                  <th>Location</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((e) => (
                  <tr key={e.id} style={styles.row}>
                    <td>{e.name}</td>
                    <td>{e.emp_id}</td>
                    <td>{e.salary}</td>
                    <td>{e.location}</td>
                    <td>
                      {/* ✅ EDIT */}
                      <button
                        style={styles.editBtn}
                        onClick={() => {
                          setForm(e);
                          setEditId(e.id);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        Edit
                      </button>

                      {/* DELETE */}
                      <button
                        style={styles.deleteBtn}
                        onClick={() => deleteEmp(e.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

/* 🎨 STYLES */
const styles = {
  page: { background: "#f4f6f9", minHeight: "100vh" },

  navbar: {
    background: "#111",
    color: "white",
    padding: "12px 20px",
    display: "flex",
    justifyContent: "space-between"
  },

  logoutBtn: {
    background: "#fff",
    border: "none",
    padding: "6px 12px",
    cursor: "pointer"
  },

  container: {
    padding: "20px",
    maxWidth: "900px",
    margin: "auto"
  },

  card: {
    background: "#fff",
    padding: "18px",
    borderRadius: "8px",
    marginBottom: "15px"
  },

  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginBottom: "10px"
  },

  input: {
    padding: "8px",
    border: "1px solid #ccc"
  },

  updateBtn: {
    background: "#111",
    color: "#fff",
    padding: "6px 12px",
    border: "none",
    cursor: "pointer"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse"
  },

  tableHeader: {
    background: "#111",
    color: "white"
  },

  row: {
    textAlign: "center",
    borderBottom: "1px solid #ddd",
    height: "40px"
  },

  editBtn: {
    background: "#007bff",
    color: "white",
    border: "none",
    padding: "5px 10px",
    marginRight: "5px",
    cursor: "pointer"
  },

  deleteBtn: {
    background: "red",
    color: "white",
    border: "none",
    padding: "5px 10px",
    cursor: "pointer"
  }
};

export default Employee;