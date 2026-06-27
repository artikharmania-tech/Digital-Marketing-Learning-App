const API_BASE = '/api';

const DAILY_TIPS = [
  'Use Google Search Console to monitor your site\'s search performance and fix indexing issues.',
  'Post consistently on social media — algorithms favor accounts that post regularly.',
  'Segment your email list for higher open rates and better engagement.',
  'A/B test one element at a time to know exactly what made the difference.',
  'Long-tail keywords convert better because they match specific user intent.',
  'Video content gets 1200% more shares than text and images combined.',
  'Set up Google Analytics goals to track meaningful conversions on your site.',
  'Use UTM parameters to track where your traffic is coming from.',
  'Write for featured snippets — they capture 30% of all search clicks.',
  'Most people read subject lines first — make them compelling and concise.',
  'Retarget website visitors with display ads — they\'re 70% more likely to convert.',
  'Mobile optimization is critical — 60% of searches happen on mobile devices.'
];

let lessonsCache = {};
let currentLessonId = null;
let currentQuiz = null;
let currentQIndex = 0;
let quizScore = 0;
let quizTimer = null;
let seconds = 0;
let state = {
  completedLessons: [],
  quizResults: [],
  streak: { count: 0, lastDate: '' }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

async function apiFetch(url, opts = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opts
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

async function loadProgress() {
  try {
    const data = await apiFetch('/progress');
    state.completedLessons = data.completedLessons || [];
    state.quizResults = data.quizResults || [];
    state.streak = data.streak || { count: 0, lastDate: '' };
  } catch (e) {
    console.warn('Could not load progress:', e);
  }
}

async function loadLessons() {
  try {
    const lessons = await apiFetch('/lessons');
    lessonsCache = {};
    for (const l of lessons) {
      lessonsCache[l.id] = l;
    }
  } catch (e) {
    console.warn('Could not load lessons:', e);
  }
}

function updateStreak() {
  document.getElementById('streakCount').textContent = state.streak.count || 0;
}

function navigate(page) {
  $$('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  $$('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === page);
  });
  renderPage(page);
}

function renderPage(page) {
  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'seo': case 'social': case 'email': case 'googleads': renderLessons(page); break;
    case 'certifications': renderCertifications(); break;
    case 'quizzes': resetQuizUI(); break;
    case 'progress': renderProgress(); break;
  }
}

function getCategoryLabel(cat) {
  return { seo: 'SEO', social: 'Social Media', email: 'Email Marketing', googleads: 'Google Ads' }[cat] || cat;
}

async function renderDashboard() {
  try {
    const progress = await apiFetch('/progress');
    const completed = progress.completedLessons || [];
    state.completedLessons = completed;

    document.getElementById('lessonsCompleted').textContent = completed.length;
    document.getElementById('quizzesPassed').textContent = (progress.quizResults || []).filter(r => r.passed).length;
    document.getElementById('dashStreak').textContent = progress.streak?.count || 0;

    const certs = await apiFetch('/progress/certifications');
    document.getElementById('certificationsEarned').textContent = certs.filter(c => c.earned).length;

    const continueDiv = document.getElementById('continueLearning');
    const incomplete = Object.values(lessonsCache).filter(l => !completed.includes(l.id));
    if (incomplete.length === 0) {
      continueDiv.innerHTML = 'All lessons completed! Check out the certifications page.';
    } else if (completed.length === 0) {
      continueDiv.textContent = 'Start your first lesson to begin tracking!';
    } else {
      continueDiv.innerHTML = `Continue with <strong>${incomplete[0].title}</strong> (${getCategoryLabel(incomplete[0].category)})`;
    }

    document.getElementById('dailyTip').textContent = DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)];
    updateStreak();
  } catch (e) {
    console.warn('Dashboard load error:', e);
  }
}

function renderLessons(category) {
  Object.values(lessonsCache).filter(l => l.category === category).forEach(l => {
    const card = document.querySelector(`.lesson-card[data-lesson="${l.id}"]`);
    if (!card) return;
    const statusEl = card.querySelector('.lesson-status');
    if (state.completedLessons.includes(l.id)) {
      statusEl.textContent = 'Completed';
      statusEl.className = 'lesson-status completed';
    } else {
      statusEl.textContent = 'Not started';
      statusEl.className = 'lesson-status';
    }
  });
}

async function openLesson(lessonId) {
  currentLessonId = lessonId;
  try {
    const lesson = await apiFetch(`/lessons/${lessonId}`);
    document.getElementById('lessonContent').innerHTML = lesson.content;
    document.getElementById('lessonModal').classList.remove('hidden');

    const btn = document.getElementById('completeLessonBtn');
    if (state.completedLessons.includes(lessonId)) {
      btn.textContent = 'Already Completed';
      btn.disabled = true;
      btn.style.opacity = '0.6';
    } else {
      btn.textContent = 'Mark as Complete';
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.onclick = completeLesson;
    }
  } catch (e) {
    console.error('Error loading lesson:', e);
  }
}

async function completeLesson() {
  if (!currentLessonId) return;
  try {
    await apiFetch(`/progress/lessons/${currentLessonId}/complete`, { method: 'POST' });
    const btn = document.getElementById('completeLessonBtn');
    btn.textContent = 'Completed!';
    btn.disabled = true;
    btn.style.opacity = '0.6';
    state.completedLessons.push(currentLessonId);
    await loadProgress();
    renderDashboard();
    renderLessons(lessonsCache[currentLessonId]?.category);
    renderCertifications();
    renderProgress();
  } catch (e) {
    console.error('Error completing lesson:', e);
  }
}

function closeLessonModal() {
  document.getElementById('lessonModal').classList.add('hidden');
}

async function renderCertifications() {
  try {
    const certs = await apiFetch('/progress/certifications');
    certs.forEach(c => {
      const card = document.querySelector(`.cert-card[data-cert="${c.category}"]`);
      if (!card) return;
      const pct = Math.round((c.completed / c.total) * 100);
      card.querySelector('.cert-progress span').style.width = pct + '%';
      if (c.earned) {
        card.classList.add('earned');
        card.querySelector('.cert-status').textContent = 'Earned!';
      } else {
        card.classList.remove('earned');
        card.querySelector('.cert-status').textContent = `${c.completed}/${c.total} lessons`;
      }
    });
  } catch (e) {
    console.warn('Cert load error:', e);
  }
}

function resetQuizUI() {
  document.getElementById('quizSetup').classList.remove('hidden');
  document.getElementById('quizActive').classList.add('hidden');
  document.getElementById('quizResult').classList.add('hidden');
}

async function startQuiz(topic) {
  try {
    const questions = await apiFetch(`/quizzes/${topic}`);
    if (!questions || questions.length === 0) return;

    currentQuiz = questions;
    currentQIndex = 0;
    quizScore = 0;
    seconds = 0;
    currentQuiz._topic = topic;

    document.getElementById('quizSetup').classList.add('hidden');
    document.getElementById('quizActive').classList.remove('hidden');
    document.getElementById('quizResult').classList.add('hidden');

    if (quizTimer) clearInterval(quizTimer);
    quizTimer = setInterval(() => {
      seconds++;
      document.getElementById('quizTimer').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }, 1000);

    showQuestion();
  } catch (e) {
    console.error('Error starting quiz:', e);
  }
}

function showQuestion() {
  if (currentQIndex >= currentQuiz.length) {
    endQuiz();
    return;
  }

  const q = currentQuiz[currentQIndex];
  document.getElementById('quizQuestionNum').textContent = `${currentQIndex + 1}/${currentQuiz.length}`;
  document.getElementById('quizScore').textContent = `Score: ${quizScore}`;
  document.getElementById('quizQuestion').textContent = q.q;

  const container = document.getElementById('quizOptions');
  container.innerHTML = '';
  document.getElementById('quizNextBtn').classList.add('hidden');

  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.textContent = opt;
    btn.dataset.index = i;
    btn.addEventListener('click', () => selectAnswer(i));
    container.appendChild(btn);
  });
}

function selectAnswer(index) {
  const q = currentQuiz[currentQIndex];
  const options = document.querySelectorAll('.quiz-option');
  options.forEach((opt, i) => {
    opt.classList.add('disabled');
    if (i === q.correct) opt.classList.add('correct');
    if (i === index && i !== q.correct) opt.classList.add('wrong');
    if (i === index) opt.classList.add('selected');
  });
  if (index === q.correct) {
    quizScore++;
    document.getElementById('quizScore').textContent = `Score: ${quizScore}`;
  }
  document.getElementById('quizNextBtn').classList.remove('hidden');
}

function nextQuestion() {
  currentQIndex++;
  showQuestion();
}

async function endQuiz() {
  clearInterval(quizTimer);
  document.getElementById('quizActive').classList.add('hidden');
  document.getElementById('quizResult').classList.remove('hidden');

  const total = currentQuiz.length;
  const pct = Math.round((quizScore / total) * 100);
  const passed = pct >= 60;

  document.getElementById('resultIcon').className = passed ? 'fas fa-trophy' : 'fas fa-redo';
  document.getElementById('resultIcon').style.color = passed ? '#f1c40f' : '#e94560';
  document.getElementById('resultTitle').textContent = passed ? 'Congratulations!' : 'Keep Practicing!';
  document.getElementById('resultText').textContent = `You scored ${quizScore}/${total} (${pct}%)`;

  try {
    await apiFetch('/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify({ topic: currentQuiz._topic, score: quizScore, total })
    });
    await loadProgress();
    renderDashboard();
    renderProgress();
  } catch (e) {
    console.warn('Could not save quiz result:', e);
  }
}

function renderProgress() {
  const cats = ['seo', 'social', 'email', 'googleads'];
  const allLessons = Object.values(lessonsCache);
  const total = allLessons.length;
  const done = state.completedLessons.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  document.getElementById('overallProgressFill').style.width = pct + '%';
  document.getElementById('overallProgressText').textContent = `${done}/${total} lessons (${pct}%)`;

  cats.forEach(cat => {
    const catLessons = allLessons.filter(l => l.category === cat);
    const catDone = catLessons.filter(l => state.completedLessons.includes(l.id));
    const catPct = Math.round((catDone.length / catLessons.length) * 100);
    const el = document.getElementById(`prog-${cat}`);
    if (el) el.style.width = catPct + '%';
    const txt = document.getElementById(`prog-${cat}-text`);
    if (txt) txt.textContent = `${catDone.length}/${catLessons.length}`;
  });

  const historyDiv = document.getElementById('quizHistory');
  if (state.quizResults.length === 0) {
    historyDiv.textContent = 'No quizzes taken yet.';
  } else {
    const recent = [...state.quizResults].reverse().slice(0, 10);
    historyDiv.innerHTML = recent.map(r => {
      const d = new Date(r.taken_at || r.date);
      return `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
        <span>${(r.topic || '').charAt(0).toUpperCase() + (r.topic || '').slice(1)} Quiz</span>
        <span>${r.score}/${r.total} ${r.passed ? '✅' : '❌'}</span>
        <span style="color:var(--text-muted);font-size:13px">${d.toLocaleDateString()}</span>
      </div>`;
    }).join('');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadLessons();
  await loadProgress();

  $$('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(item.dataset.page);
    });
  });

  $$('.btn-start').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.lesson-card');
      openLesson(card.dataset.lesson);
    });
  });

  document.getElementById('lessonModalClose').addEventListener('click', closeLessonModal);
  document.getElementById('lessonModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeLessonModal();
  });

  $$('.quiz-topic-btn').forEach(btn => {
    btn.addEventListener('click', () => startQuiz(btn.dataset.topic));
  });

  document.getElementById('quizNextBtn').addEventListener('click', nextQuestion);
  document.getElementById('quizRetryBtn').addEventListener('click', () => {
    if (currentQuiz) startQuiz(currentQuiz._topic || 'mixed');
  });
  document.getElementById('quizBackBtn').addEventListener('click', resetQuizUI);

  updateStreak();
  navigate('dashboard');
  renderCertifications();
  renderProgress();
});
