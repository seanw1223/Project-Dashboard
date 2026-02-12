import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../api/api";
import { clearAuth, getToken, getUser } from "../auth/auth";
import { confirmAction } from "../utils/confirm";


export default function Dashboard() {
  const nav = useNavigate();
  const user = getUser();
  const token = getToken();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);


  async function loadProjects() {
    setErr("");
    setLoading(true);
    try {
      const data = await apiFetch("/api/projects", { token });

      // supports either: array OR { projects: [...] }
      const list = Array.isArray(data) ? data : (data.projects || []);
      setProjects(list);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createProject(e) {
    e.preventDefault();
    setErr("");
    setCreatingProject(true);
  
    try {
      await apiFetch("/api/projects", {
        token,
        method: "POST",
        body: JSON.stringify({ name, description }),
      });
  
      setName("");
      setDescription("");
      await loadProjects();
    } catch (e) {
      setErr(e.message);
    } finally {
      setCreatingProject(false);
    }
  }
  

  async function deleteProject(projectId) {
    if (!confirmAction("Delete this project and all its tasks? This cannot be undone.")) return;
  
    setErr("");
    try {
      await apiFetch(`/api/projects/${projectId}`, {
        token,
        method: "DELETE",
      });
      await loadProjects();
    } catch (e) {
      setErr(e.message);
    }
  }

  async function deleteAccount() {
    if (!confirmAction("Delete your account and ALL your data? This cannot be undone.")) return;
  
    setErr("");
    try {
      await apiFetch("/api/auth/me", {
        token,
        method: "DELETE",
      });
  
      clearAuth();
      nav("/register"); // or "/login"
    } catch (e) {
      setErr(e.message);
    }
  }
  
  

  function logout() {
    clearAuth();
    nav("/login");
  }
  

  return (
    <div className="container stack">
      <div className="row">
        <div>
          <h2>Dashboard</h2>
          <p className="subtle">Logged in as: {user?.email || "unknown"}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
  <button onClick={logout} className="btn-danger">Logout</button>
</div>

      </div>
  
      <div className="card stack">
        <h3>Create Project</h3>
        <form onSubmit={createProject} className="stack" style={{ maxWidth: 520 }}>
          <input
            placeholder="Project name (required)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
  type="submit"
  disabled={!name.trim() || creatingProject}
  className="btn-primary"
>
  {creatingProject ? "Creating..." : "Create"}
</button>

        </form>
  
        {err && <p className="error">{err}</p>}
      </div>
  
      <div className="card stack">
        <div className="row">
          <h3>Your Projects</h3>
          <span className="badge">{projects.length} total</span>
        </div>
  
        {loading ? (
          <p className="subtle">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="subtle">No projects yet. Create your first one above.</p>
        ) : (
          <div className="stack">
            {projects.map((p) => (
              <div key={p.id} className="card row" style={{ padding: 12 }}>
                <div>
                  <strong>{p.name}</strong>
                  {p.description ? (
                    <div className="subtle">{p.description}</div>
                  ) : null}
                </div>
  
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Link to={`/projects/${p.id}`}>Open</Link>
                  <button
                    onClick={() => deleteProject(p.id)}
                    className="btn-danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card stack">
  <h3>Danger Zone</h3>
  <p className="subtle">Deleting your account removes all your projects and tasks permanently.</p>
  <button onClick={deleteAccount} className="btn-danger">
    Delete Account
  </button>
</div>

    </div>

    
  );
  
}
