import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'crm_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.userEmail = decoded.email;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Initialize database
async function initializeDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // Create users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create leads table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS leads (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        state VARCHAR(10) NOT NULL,
        status VARCHAR(50) DEFAULT 'new',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        INDEX (user_id)
      )
    `);

    connection.release();
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  }
}

// Routes

// Auth - Signup
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const connection = await pool.getConnection();
    
    // Check if user exists
    const [existing] = await connection.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      connection.release();
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await connection.execute(
      'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
      [email, hashedPassword, name || email.split('@')[0]]
    );

    const userId = result.insertId;
    const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: '30d' });

    connection.release();

    res.json({
      message: 'User created successfully',
      token,
      user: { id: userId, email, name: name || email.split('@')[0] }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Auth - Login
app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const connection = await pool.getConnection();
    
    const [users] = await connection.execute('SELECT * FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      connection.release();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      connection.release();
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });

    connection.release();

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, name: user.name }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user info
app.get('/api/user', verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [users] = await connection.execute('SELECT id, email, name FROM users WHERE id = ?', [req.userId]);
    connection.release();

    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all leads for user
app.get('/api/leads', verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [leads] = await connection.execute(
      'SELECT * FROM leads WHERE user_id = ? ORDER BY created_at DESC',
      [req.userId]
    );
    connection.release();

    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create lead
app.post('/api/leads', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, state, status, notes } = req.body;

    if (!name || !email || !phone || !state) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO leads (user_id, name, email, phone, state, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.userId, name, email, phone, state, status || 'new', notes || '']
    );
    connection.release();

    res.json({ id: result.insertId, message: 'Lead created' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update lead
app.put('/api/leads/:id', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, state, status, notes } = req.body;
    const leadId = req.params.id;

    const connection = await pool.getConnection();
    
    // Verify ownership
    const [leads] = await connection.execute('SELECT user_id FROM leads WHERE id = ?', [leadId]);
    if (leads.length === 0 || leads[0].user_id !== req.userId) {
      connection.release();
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await connection.execute(
      'UPDATE leads SET name = ?, email = ?, phone = ?, state = ?, status = ?, notes = ? WHERE id = ?',
      [name, email, phone, state, status, notes || '', leadId]
    );
    connection.release();

    res.json({ message: 'Lead updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete lead
app.delete('/api/leads/:id', verifyToken, async (req, res) => {
  try {
    const leadId = req.params.id;

    const connection = await pool.getConnection();
    
    // Verify ownership
    const [leads] = await connection.execute('SELECT user_id FROM leads WHERE id = ?', [leadId]);
    if (leads.length === 0 || leads[0].user_id !== req.userId) {
      connection.release();
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await connection.execute('DELETE FROM leads WHERE id = ?', [leadId]);
    connection.release();

    res.json({ message: 'Lead deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get lead statistics
app.get('/api/leads/stats', verifyToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [stats] = await connection.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN state = 'NY' THEN 1 ELSE 0 END) as ny,
        SUM(CASE WHEN state = 'FL' THEN 1 ELSE 0 END) as fl,
        SUM(CASE WHEN state = 'TX' THEN 1 ELSE 0 END) as tx,
        SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END) as converted
      FROM leads WHERE user_id = ?`,
      [req.userId]
    );
    
    connection.release();

    res.json(stats[0] || { total: 0, ny: 0, fl: 0, tx: 0, converted: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk import leads
app.post('/api/leads/import', verifyToken, async (req, res) => {
  try {
    const { leads } = req.body;

    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ message: 'No leads provided' });
    }

    const connection = await pool.getConnection();
    let imported = 0;
    let duplicates = 0;
    let errors = 0;

    for (const lead of leads) {
      try {
        // Check for duplicates
        const [existing] = await connection.execute(
          'SELECT id FROM leads WHERE user_id = ? AND email = ?',
          [req.userId, lead.email]
        );

        if (existing.length > 0) {
          duplicates++;
          continue;
        }

        await connection.execute(
          'INSERT INTO leads (user_id, name, email, phone, state, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [req.userId, lead.name, lead.email, lead.phone, lead.state, 'new', lead.notes || '']
        );
        imported++;
      } catch (error) {
        errors++;
      }
    }

    connection.release();

    res.json({ imported, duplicates, errors });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'CRM Backend is running' });
});

// Start server
const PORT = process.env.PORT || 3000;

initializeDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 CRM Backend running on port ${PORT}`);
  });
});
