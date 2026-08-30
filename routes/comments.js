const express = require('express');
const dbPromise = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
let db;
dbPromise.then(database => {
  db = database;
});

// ---------- Get all comments for a post ----------
router.get('/post/:postId', (req, res) => {
  const comments = db.prepare(`
    SELECT c.id, c.content, c.created_at, u.id as author_id, u.username as author_name
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `).all(req.params.postId);

  res.json(comments);
});

// ---------- Add a comment to a post ----------
router.post('/post/:postId', requireAuth, (req, res) => {
  const { content } = req.body;
  const postId = req.params.postId;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content is required' });
  }

  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const result = db.prepare(
    'INSERT INTO comments (content, post_id, author_id) VALUES (?, ?, ?)'
  ).run(content.trim(), postId, req.user.id);

  const comment = db.prepare(`
    SELECT c.id, c.content, c.created_at, u.id as author_id, u.username as author_name
    FROM comments c JOIN users u ON c.author_id = u.id
    WHERE c.id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(comment);
});

// ---------- Delete a comment (comment author OR post author can delete) ----------
router.delete('/:id', requireAuth, (req, res) => {
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });

  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(comment.post_id);

  const isCommentAuthor = comment.author_id === req.user.id;
  const isPostAuthor = post && post.author_id === req.user.id;

  if (!isCommentAuthor && !isPostAuthor) {
    return res.status(403).json({ error: 'You cannot delete this comment' });
  }

  db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Comment deleted successfully' });
});

module.exports = router;
