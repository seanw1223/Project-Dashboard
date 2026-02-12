const db = require('../db'); // your Postgres pool

// Helper: check if user owns the project
async function checkProjectOwnership(projectId, userId) {
    const project = await db.query(
        'SELECT * FROM projects WHERE id=$1 AND user_id=$2',
        [projectId, userId]
    );
    return project.rows.length > 0;
}


async function createTask(req, res) {
    try {
        const { projectId } = req.params;
        const { title, description, status, priority, due_date } = req.body;
        const userId = req.user.id;

        const ownsProject = await checkProjectOwnership(projectId, userId);
        if (!ownsProject) return res.status(403).json({ error: 'Unauthorized' });

        const result = await db.query(
            `INSERT INTO tasks (project_id, title, description, status, priority, due_date)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [projectId, title, description || '', status || 'pending', priority || null, due_date || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

async function getTasks(req, res) {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        const ownsProject = await checkProjectOwnership(projectId, userId);
        if (!ownsProject) return res.status(403).json({ error: 'Unauthorized' });

        const tasks = await db.query('SELECT * FROM tasks WHERE project_id=$1', [projectId]);
        res.json(tasks.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

async function getTask(req, res) {
    try {
        const { projectId, taskId } = req.params;
        const userId = req.user.id;

        const ownsProject = await checkProjectOwnership(projectId, userId);
        if (!ownsProject) return res.status(403).json({ error: 'Unauthorized' });

        const task = await db.query('SELECT * FROM tasks WHERE id=$1 AND project_id=$2', [taskId, projectId]);
        if (!task.rows.length) return res.status(404).json({ error: 'Task not found' });

        res.json(task.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

async function updateTask(req, res) {
    try {
        const { projectId, taskId } = req.params;
        const { title, description, status, priority, due_date } = req.body;
        const userId = req.user.id;

        const ownsProject = await checkProjectOwnership(projectId, userId);
        if (!ownsProject) return res.status(403).json({ error: 'Unauthorized' });

        const task = await db.query('SELECT * FROM tasks WHERE id=$1 AND project_id=$2', [taskId, projectId]);
        if (!task.rows.length) return res.status(404).json({ error: 'Task not found' });

        const result = await db.query(
            `UPDATE tasks SET title=$1, description=$2, status=$3, priority=$4, due_date=$5
             WHERE id=$6 RETURNING *`,
            [title || task.rows[0].title, description || task.rows[0].description,
             status || task.rows[0].status, priority || task.rows[0].priority,
             due_date || task.rows[0].due_date, taskId]
        );

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

async function deleteTask(req, res) {
    try {
        const { projectId, taskId } = req.params;
        const userId = req.user.id;

        const ownsProject = await checkProjectOwnership(projectId, userId);
        if (!ownsProject) return res.status(403).json({ error: 'Unauthorized' });

        const result = await db.query('DELETE FROM tasks WHERE id=$1 AND project_id=$2 RETURNING *', [taskId, projectId]);
        if (!result.rows.length) return res.status(404).json({ error: 'Task not found' });

        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
}

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
