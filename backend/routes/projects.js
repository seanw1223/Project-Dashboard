const express = require('express');
const router = express.Router();
const pool = require('../db');
const authenticateToken = require('../middleware/auth');
console.log('authenticateToken is:', authenticateToken);

// Create a new project (protected route)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    const result = await pool.query(
      `INSERT INTO projects (name, description, user_id)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, user_id, created_at`,
      [name, description || '', req.user.id] // req.user comes from token
    );

    res.status(201).json({
      message: 'Project created successfully',
      project: result.rows[0],
    });

  } catch (err) {
    console.error('CREATE PROJECT ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get all projects for the authenticated user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id; // comes from JWT token
    const result = await pool.query(
      'SELECT id, name, description, created_at FROM projects WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );

    res.json({
      projects: result.rows
    });
  } catch (err) {
    console.error('GET PROJECTS ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Get a single project by ID for the authenticated user
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;          // from JWT
    const projectId = req.params.id;     // from URL

    const result = await pool.query(
      'SELECT id, name, description, created_at FROM projects WHERE id = $1 AND user_id = $2',
      [projectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ project: result.rows[0] });
  } catch (err) {
    console.error('GET PROJECT BY ID ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Update a project by ID
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    const projectId = req.params.id;
    const userId = req.user.id;

    const result = await pool.query(
      'UPDATE projects SET name = $1, description = $2 WHERE id = $3 AND user_id = $4 RETURNING *',
      [name, description, projectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found or not yours' });
    }

    res.json({ message: 'Project updated', project: result.rows[0] });
  } catch (err) {
    console.error('UPDATE PROJECT ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// Delete a project by ID
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const projectId = req.params.id;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM projects WHERE id = $1 AND user_id = $2 RETURNING *',
      [projectId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found or not yours' });
    }

    res.json({ message: 'Project deleted', project: result.rows[0] });
  } catch (err) {
    console.error('DELETE PROJECT ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

module.exports = router;
