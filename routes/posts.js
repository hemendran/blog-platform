const express = require('express');
const dbPromise = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();
let db;
dbPromise.then(database => {
  db = database;
});

// ---------- Get all posts (with author name + comment count) ----------
router.get('/', optionalAuth, (req, res) => {
  const posts = db.prepare(`
    SELECT p.id, p.title, p.content, p.created_at, p.updated_at,
           u.id as author_id, u.username as author_name,
           (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) as comment_count
    FROM posts p
    JOIN users u ON p.author_id = u.id
    ORDER BY p.created_at DESC
  `).all();

  res.json(posts);
});

// ---------- Get a single post ----------
router.get('/:id', (req, res) => {
  const post = db.prepare(`
    SELECT p.id, p.title, p.content, p.created_at, p.updated_at,
           u.id as author_id, u.username as author_name
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.id = ?
  `).get(req.params.id);

  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

// ---------- Create a post ----------
router.post('/', requireAuth, (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  const result = db.prepare(
    'INSERT INTO posts (title, content, author_id) VALUES (?, ?, ?)'
  ).run(title, content, req.user.id);

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(post);
});

// ---------- Edit a post (author only) ----------
router.put('/:id', requireAuth, (req, res) => {
  const { title, content } = req.body;
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.author_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only edit your own posts' });
  }
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required' });
  }

  db.prepare(
    `UPDATE posts SET title = ?, content = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(title, content, req.params.id);

  const updated = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// ---------- Delete a post (author only) ----------
router.delete('/:id', requireAuth, (req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.author_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own posts' });
  }

  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.json({ message: 'Post deleted successfully' });
});

module.exports = router;
