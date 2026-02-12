const authenticateToken = require("../middleware/auth");
const jwt = require('jsonwebtoken');
const express = require('express');
const router = express.Router();
const pool = require('../db'); // PostgreSQL connection
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // 2. Hash password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 3. Insert into database
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [username, email, passwordHash]
    );

    // 4. Return user (without password)
    res.status(201).json({
      message: 'User registered successfully',
      user: result.rows[0],
    });

  } catch (err) {
    // Postgres unique constraint violation (duplicate username/email)
    if (err.code === "23505") {
      // If you want it generic (works even if you don't know the constraint names)
      return res.status(409).json({ error: "Username or email already in use." });
  
      // OR: more specific if you know your constraint names:
      // if (err.constraint === "users_username_key") {
      //   return res.status(409).json({ error: "Username already in use." });
      // }
      // if (err.constraint === "users_email_key") {
      //   return res.status(409).json({ error: "Email already registered." });
      // }
      // return res.status(409).json({ error: "Account already exists." });
    }
  
    console.error("FULL ERROR:", err);
    res.status(500).json({ error: 'Server error', details: err.message });

  }
  
  
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // 2. Find user by email
    const result = await pool.query(
      'SELECT id, username, email, password_hash FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // 3. Compare password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 4. Successful login (JWT comes next)
    const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      });
      

  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

router.delete('/me', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query('DELETE FROM users WHERE id = $1', [userId]);

    return res.json({ message: 'Account deleted successfully' });

  } catch (err) {
    console.error('DELETE ACCOUNT ERROR:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});



module.exports = router;
