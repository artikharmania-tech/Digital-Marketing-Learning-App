const { Router } = require('express');
const { getDb } = require('../db');

const router = Router();

router.get('/topics', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT DISTINCT topic FROM quiz_questions ORDER BY topic').all();
  res.json(rows.map(r => r.topic));
});

router.get('/:topic', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT id, question, options, correct FROM quiz_questions WHERE topic = ?').all(req.params.topic);
  const questions = rows.map(r => ({
    id: r.id,
    q: r.question,
    options: JSON.parse(r.options),
    correct: r.correct
  }));
  res.json(questions);
});

router.post('/submit', (req, res) => {
  const { topic, score, total } = req.body;
  if (!topic || score == null || total == null) {
    return res.status(400).json({ error: 'topic, score, and total required' });
  }

  const db = getDb();
  const passed = score / total >= 0.6 ? 1 : 0;
  db.prepare('INSERT INTO quiz_results (user_id, topic, score, total, passed) VALUES (1, ?, ?, ?, ?)').run(topic, score, total, passed);

  res.json({ score, total, passed: !!passed });
});

module.exports = router;
