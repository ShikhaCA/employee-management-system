import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [search, setSearch] = useState("");

  const fetchTasks = async () => {
    const res = await axios.get(`${API}/tasks`);
    setTasks(res.data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async () => {
    if (!title) return;
    await axios.post(`${API}/tasks`, { title });
    setTitle("");
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await axios.delete(`${API}/tasks/${id}`);
    fetchTasks();
  };

  // 🔍 Filter tasks
  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* 🔥 NAVBAR */}
      <nav className="navbar navbar-dark bg-dark px-3">
        <span className="navbar-brand">MyApp</span>
      </nav>

      <div className="container mt-4">

        {/* 🔍 SEARCH */}
        <div className="d-flex mb-3">
          <input
            className="form-control me-2"
            placeholder="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-secondary">Search</button>
        </div>

        {/* ➕ ADD TASK */}
        <div className="d-flex mb-3">
          <input
            className="form-control me-2"
            placeholder="Add task"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button className="btn btn-dark" onClick={addTask}>
            Add
          </button>
        </div>

        {/* 📋 TABLE */}
        <table className="table table-bordered table-hover">
          <thead className="table-light">
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.completed ? "Done" : "Pending"}</td>

                <td>
                  <button className="btn btn-sm btn-primary me-2">
                    ✏️
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteTask(task.id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ❌ REMOVE ALL */}
        <button className="btn btn-danger">Remove All</button>
      </div>
    </div>
  );
}

export default Dashboard;