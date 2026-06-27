const { Router } = require('express');
const { getDb } = require('../db');

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT id, title, category, lesson_order FROM lessons ORDER BY lesson_order').all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  res.json(lesson);
});

router.get('/category/:category', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT id, title, category, lesson_order FROM lessons WHERE category = ? ORDER BY lesson_order').all(req.params.category);
  res.json(rows);
});

module.exports = router;
