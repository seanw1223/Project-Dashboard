const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams needed for nested routes
const { createTask, getTasks, getTask, updateTask, deleteTask } = require('../controllers/tasksController');
const authenticateToken  = require('../middleware/auth');

// All routes protected
router.use(authenticateToken);

router.post('/', createTask);
router.get('/', getTasks);
router.get('/:taskId', getTask);
router.put('/:taskId', updateTask);
router.delete('/:taskId', deleteTask);

module.exports = router;
