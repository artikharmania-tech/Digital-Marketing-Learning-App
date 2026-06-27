# Digital Marketing Learning App

Learn marketing with interactive tutorials, daily quizzes, and progress tracking.

## Features

- **SEO Tutorials** — Keyword research, on-page/off-page SEO, technical SEO
- **Social Media Marketing** — Facebook/Instagram ads, LinkedIn, TikTok, content planning
- **Email Marketing** — List building, copywriting, automation, A/B testing
- **Google Ads** — Search/display campaigns, bidding, conversion tracking
- **Certifications** — Earn certificates by completing all lessons in a category
- **Daily Quizzes** — Test your knowledge across 5 topics with instant feedback
- **Progress Tracking** — Track completed lessons, quiz scores, and daily streaks

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript (vanilla) |
| Backend | Node.js + Express |
| Database | SQLite (via better-sqlite3) |
| Testing | Jest + Supertest |

## Getting Started

### Prerequisites

- Node.js 18+

### Install

```bash
npm install
```

### Seed the database

```bash
npm run seed
```

### Start the app

```bash
npm start
```

Open http://localhost:3000 in your browser.

### Development mode (auto-restart)

```bash
npm run dev
```

## Run Tests

```bash
npm test
```

## Project Structure

```
├── index.html          Frontend HTML
├── style.css           Frontend styles
├── script.js           Frontend JavaScript (API client)
├── package.json        Dependencies and scripts
├── .env                Environment variables
├── server/
│   ├── index.js        Express server entry
│   ├── db.js           SQLite database setup
│   ├── seed.js         Database seed script
│   └── routes/
│       ├── lessons.js  Lessons API
│       ├── quizzes.js  Quizzes API
│       └── progress.js Progress & certifications API
├── tests/
│   └── api.test.js     API integration tests
└── data/               SQLite database storage
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/lessons | List all lessons |
| GET | /api/lessons/:id | Get lesson details |
| GET | /api/lessons/category/:cat | Filter by category |
| GET | /api/quizzes/topics | List quiz topics |
| GET | /api/quizzes/:topic | Get quiz questions |
| POST | /api/quizzes/submit | Submit quiz results |
| GET | /api/progress | Get full progress |
| POST | /api/progress/lessons/:id/complete | Mark lesson done |
| GET | /api/progress/certifications | Certification status |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3000 | Server port |
| DB_PATH | ./data/app.db | SQLite file path |
