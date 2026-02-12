require('dotenv').config({ path: __dirname + '/.env' });
console.log('JWT_SECRET:', process.env.JWT_SECRET);
const express = require('express');
const cors = require('cors');

const app = express();

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks'); 


const pool = require('./db');

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) console.error('DB connection error:', err);
  else console.log('DB connected:', res.rows[0]);
});


// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects/:projectId/tasks', taskRoutes);

app.get('/api/test', (req, res) => {
  res.send('Backend reached via Vite proxy ✅');
});



// Test route
app.get('/', (req, res) => {
  res.send('Project Management Dashboard API is running!');
});



// Start server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


