const request = require('supertest');
const path = require('path');
const fs = require('fs');

process.env.DB_PATH = path.join(__dirname, '..', 'data', 'test.db');

try { fs.unlinkSync(process.env.DB_PATH); } catch (e) { /* ignore */ }

const seed = require('../server/seed');
const { getDb } = require('../server/db');
let app;

beforeAll(() => {
  seed();
  getDb().exec('DELETE FROM quiz_results; DELETE FROM completed_lessons; DELETE FROM streaks;');
  app = require('../server/index');
});

afterAll(() => {
  try { getDb().close(); } catch (e) { /* ignore */ }
  try { fs.unlinkSync(process.env.DB_PATH); } catch (e) { /* ignore */ }
});

describe('GET /api/lessons', () => {
  it('returns all lessons', async () => {
    const res = await request(app).get('/api/lessons');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(16);
  });

  it('each lesson has required fields', async () => {
    const res = await request(app).get('/api/lessons');
    res.body.forEach(l => {
      expect(l).toHaveProperty('id');
      expect(l).toHaveProperty('title');
      expect(l).toHaveProperty('category');
    });
  });
});

describe('GET /api/lessons/:id', () => {
  it('returns a single lesson with content', async () => {
    const res = await request(app).get('/api/lessons/seo1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('seo1');
    expect(res.body.title).toBe('Keyword Research');
    expect(res.body).toHaveProperty('content');
    expect(res.body.content).toContain('Keyword Research');
  });

  it('returns 404 for unknown lesson', async () => {
    const res = await request(app).get('/api/lessons/nonexistent');
    expect(res.status).toBe(404);
  });
});

describe('GET /api/lessons/category/:category', () => {
  it('filters lessons by category', async () => {
    const res = await request(app).get('/api/lessons/category/seo');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(4);
    res.body.forEach(l => expect(l.category).toBe('seo'));
  });

  it('returns empty array for unknown category', async () => {
    const res = await request(app).get('/api/lessons/category/unknown');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

describe('Quiz endpoints', () => {
  it('GET /api/quizzes/topics returns available topics', async () => {
    const res = await request(app).get('/api/quizzes/topics');
    expect(res.status).toBe(200);
    expect(res.body).toContain('seo');
    expect(res.body).toContain('mixed');
  });

  it('GET /api/quizzes/:topic returns questions with correct answer', async () => {
    const res = await request(app).get('/api/quizzes/seo');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(5);
    res.body.forEach(q => {
      expect(q).toHaveProperty('q');
      expect(q).toHaveProperty('options');
      expect(Array.isArray(q.options)).toBe(true);
      expect(q.options.length).toBe(4);
      expect(q).toHaveProperty('correct');
      expect(typeof q.correct).toBe('number');
    });
  });

  it('POST /api/quizzes/submit saves and returns score', async () => {
    const res = await request(app)
      .post('/api/quizzes/submit')
      .send({ topic: 'seo', score: 4, total: 5 });
    expect(res.status).toBe(200);
    expect(res.body.score).toBe(4);
    expect(res.body.total).toBe(5);
    expect(res.body.passed).toBe(true);
  });

  it('POST /api/quizzes/submit detects failing score', async () => {
    const res = await request(app)
      .post('/api/quizzes/submit')
      .send({ topic: 'seo', score: 2, total: 5 });
    expect(res.status).toBe(200);
    expect(res.body.passed).toBe(false);
  });

  it('POST /api/quizzes/submit returns 400 without required fields', async () => {
    const res = await request(app)
      .post('/api/quizzes/submit')
      .send({});
    expect(res.status).toBe(400);
  });
});

describe('Progress endpoints', () => {
  it('GET /api/progress returns full progress data', async () => {
    const res = await request(app).get('/api/progress');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalLessons');
    expect(res.body).toHaveProperty('completedLessons');
    expect(res.body).toHaveProperty('categoryProgress');
    expect(res.body).toHaveProperty('quizResults');
    expect(res.body).toHaveProperty('streak');
    expect(res.body.totalLessons).toBe(16);
    expect(res.body.completedCount).toBe(0);
  });

  it('POST /api/progress/lessons/:id/complete marks lesson', async () => {
    const res = await request(app)
      .post('/api/progress/lessons/seo1/complete');
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Lesson completed');

    const progress = await request(app).get('/api/progress');
    expect(progress.body.completedCount).toBe(1);
  });

  it('POST /api/progress/lessons/:id/complete is idempotent', async () => {
    const res = await request(app)
      .post('/api/progress/lessons/seo1/complete');
    expect(res.status).toBe(200);
    expect(res.body.alreadyCompleted).toBe(true);
  });

  it('POST /api/progress/lessons/:id/complete returns 404 for unknown lesson', async () => {
    const res = await request(app)
      .post('/api/progress/lessons/unknown/complete');
    expect(res.status).toBe(404);
  });

  it('GET /api/progress/certifications returns status for all categories', async () => {
    const res = await request(app).get('/api/progress/certifications');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(4);
    res.body.forEach(c => {
      expect(c).toHaveProperty('category');
      expect(c).toHaveProperty('completed');
      expect(c).toHaveProperty('total');
      expect(c).toHaveProperty('earned');
    });
  });
});

describe('Static file serving', () => {
  it('serves index.html', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Digital Marketing Learning App');
  });

  it('serves script.js', async () => {
    const res = await request(app).get('/script.js');
    expect(res.status).toBe(200);
    expect(res.text).toContain('API_BASE');
  });

  it('serves style.css', async () => {
    const res = await request(app).get('/style.css');
    expect(res.status).toBe(200);
    expect(res.text).toContain('--accent');
  });
});
