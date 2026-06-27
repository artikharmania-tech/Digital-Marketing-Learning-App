const { Router } = require('express');
const { getDb } = require('../db');

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();

  const totalLessons = db.prepare('SELECT COUNT(*) as count FROM lessons').get().count;
  const completedLessons = db.prepare('SELECT lesson_id FROM completed_lessons WHERE user_id = 1').all().map(r => r.lesson_id);

  const quizResults = db.prepare('SELECT topic, score, total, passed, taken_at FROM quiz_results WHERE user_id = 1 ORDER BY taken_at DESC').all();

  const streak = db.prepare('SELECT count, last_date FROM streaks WHERE user_id = 1').get() || { count: 0, last_date: null };

  const catRows = db.prepare('SELECT category, COUNT(*) as total FROM lessons GROUP BY category').all();
  const categoryProgress = catRows.map(cat => {
    const done = db.prepare('SELECT COUNT(*) as count FROM completed_lessons cl JOIN lessons l ON cl.lesson_id = l.id WHERE l.category = ? AND cl.user_id = 1').get(cat.category).count;
    return { category: cat.category, completed: done, total: cat.total };
  });

  res.json({
    totalLessons,
    completedLessons,
    completedCount: completedLessons.length,
    categoryProgress,
    quizResults,
    streak
  });
});

router.post('/lessons/:lessonId/complete', (req, res) => {
  const db = getDb();
  const { lessonId } = req.params;

  const lesson = db.prepare('SELECT id FROM lessons WHERE id = ?').get(lessonId);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  try {
    db.prepare('INSERT INTO completed_lessons (user_id, lesson_id) VALUES (1, ?)').run(lessonId);
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.json({ message: 'Already completed', alreadyCompleted: true });
    }
    throw e;
  }

  updateStreak(db);
  res.json({ message: 'Lesson completed', lessonId });
});

router.get('/certifications', (req, res) => {
  const db = getDb();
  const categories = db.prepare('SELECT category, COUNT(*) as total FROM lessons GROUP BY category').all();
  const results = categories.map(cat => {
    const done = db.prepare('SELECT COUNT(*) as count FROM completed_lessons cl JOIN lessons l ON cl.lesson_id = l.id WHERE l.category = ? AND cl.user_id = 1').get(cat.category).count;
    return {
      category: cat.category,
      completed: done,
      total: cat.total,
      earned: done === cat.total
    };
  });
  res.json(results);
});

function updateStreak(db) {
  const today = new Date().toDateString();
  const streak = db.prepare('SELECT count, last_date FROM streaks WHERE user_id = 1').get();

  if (!streak || streak.last_date !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    let newCount = 1;

    if (streak && streak.last_date === yesterday) {
      newCount = streak.count + 1;
    }

    db.prepare('INSERT OR REPLACE INTO streaks (user_id, count, last_date) VALUES (1, ?, ?)').run(newCount, today);
  }
}

module.exports = router;
