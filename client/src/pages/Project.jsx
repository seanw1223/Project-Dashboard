import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiFetch } from "../api/api";
import { getToken } from "../auth/auth";
import { confirmAction } from "../utils/confirm";


export default function Project() {
  const { projectId } = useParams();
  const token = getToken();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creatingTask, setCreatingTask] = useState(false);

 



  async function loadData() {
    setLoading(true);
    setErr("");

    try {
      // fetch project details
      const projectData = await apiFetch(`/api/projects/${projectId}`, { token });

// Support common shapes: {project: {...}}, [{...}], or {...}
const resolvedProject =
  projectData?.project ||
  (Array.isArray(projectData) ? projectData[0] : projectData);

setProject(resolvedProject);


      // fetch tasks
      const taskData = await apiFetch(
        `/api/projects/${projectId}/tasks`,
        { token }
      );

      const list = Array.isArray(taskData)
        ? taskData
        : (taskData.tasks || []);

      setTasks(list);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  if (loading)
    return (
      <div className="container">
        <p className="subtle">Loading project...</p>
      </div>
    );
  
    if (err)
        return (
          <div className="container stack">
            <p className="error">{err}</p>
            <Link to="/dashboard" className="badge">← Back to dashboard</Link>
          </div>
        );
      

  return (
    <div className="container stack">
      <Link to="/dashboard" className="badge">← Back to dashboard</Link>

      <div className="card stack">
  <h2>{project?.name}</h2>
  {project?.description ? <p className="subtle">{project.description}</p> : null}
</div>
<div className="card stack">
        <div className="row">
          <h3>Tasks</h3>
          <span className="badge">{tasks.length} total</span>
        </div>

        <form
         onSubmit={async (e) => {
            e.preventDefault();
            setErr("");
            setCreatingTask(true);
          
            try {
              await apiFetch(`/api/projects/${projectId}/tasks`, {
                token,
                method: "POST",
                body: JSON.stringify({ title, description }),
              });
          
              setTitle("");
              setDescription("");
              await loadData();
            } catch (e) {
              setErr(e.message);
            } finally {
              setCreatingTask(false);
            }
          }}
          
          className="stack"
          style={{ maxWidth: 520 }}
        >
          <input
            placeholder="Task title (required)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            placeholder="Task description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button
  type="submit"
  disabled={!title.trim() || creatingTask}
  className="btn-primary"
>
  {creatingTask ? "Adding..." : "Add Task"}
</button>

        </form>

        {err && <p className="error">{err}</p>}
      </div>


      {tasks.length === 0 ? (
        <p className="subtle">No tasks yet.</p>
      ) : (
        <div style={{ display: "grid", gap: 10 }}>
          {tasks.map((t) => (
  <div
    key={t.id}
    className="task-card"
    style={{
     border: "1px solid var(--border)",
    background: "rgba(255,255,255,0.03)",        
      padding: 10,
      borderRadius: 8,
      display: "flex",
      justifyContent: "space-between",
      gap: 12,
      alignItems: "flex-start",
    }}
  >
    <div>
      <strong>{t.title}</strong>
      {t.description && <div style={{ fontSize: 14 }}>{t.description}</div>}
      <div style={{ marginTop: 8 }}>
  <span
    className={`status ${
      t.status === "done"
        ? "status-done"
        : t.status === "in progress"
        ? "status-progress"
        : "status-pending"
    }`}
  >
    {t.status || "pending"}
  </span>
</div>

    </div>

    <div style={{ display: "grid", gap: 8, minWidth: 160 }}>
      <select
        value={t.status || "pending"}
        onChange={async (e) => {
          const newStatus = e.target.value;
          setErr("");
          try {
            await apiFetch(`/api/projects/${projectId}/tasks/${t.id}`, {
              token,
              method: "PUT",
              body: JSON.stringify({ status: newStatus }),
            });
            await loadData();
          } catch (e) {
            setErr(e.message);
          }
        }}
      >
        <option value="pending">pending</option>
        <option value="in progress">in progress</option>
        <option value="done">done</option>
      </select>

      <button
  className="btn-danger"
  onClick={async () => {
    if (!confirmAction("Delete this task? This cannot be undone.")) return;

    setErr("");
    try {
      await apiFetch(`/api/projects/${projectId}/tasks/${t.id}`, {
        token,
        method: "DELETE",
      });
      await loadData();
    } catch (e) {
      setErr(e.message);
    }
  }}
>
  Delete
</button>

    </div>
  </div>
))}

        </div>
      )}
    </div>
  );
}
