require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const dbPromise = require('./db'); // initializes the database + schema on startup

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve the frontend
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Fallback 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

// Start server after DB is ready
dbPromise.then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Blog platform running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
