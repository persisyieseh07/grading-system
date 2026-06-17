// ==================== DATA MANAGEMENT ====================

const STORAGE_KEYS = {
  USERS: 'mcq_users',
  SESSION: 'mcq_session',
  ANSWER_KEYS: 'mcq_answer_keys',
  RESULTS: 'mcq_results',
  SETTINGS: 'mcq_settings',
};

const storage = {
  get: (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  },
  set: (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove: (key) => {
    localStorage.removeItem(key);
  },
  clear: () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};

const generateId = () => Date.now().toString(36) + Math.random().toString(36).substr(2);
const generateToken = () => Math.random().toString(36).substr(2) + Date.now().toString(36);

// ==================== SAMPLE DATA ====================

const sampleQuestions = [
  { id: 'q1', questionNumber: 1, question: 'What is the capital of France?', options: { A: 'London', B: 'Berlin', C: 'Paris', D: 'Madrid' }, correctAnswer: 'C' },
  { id: 'q2', questionNumber: 2, question: 'Which planet is known as the Red Planet?', options: { A: 'Venus', B: 'Mars', C: 'Jupiter', D: 'Saturn' }, correctAnswer: 'B' },
  { id: 'q3', questionNumber: 3, question: 'What is the chemical symbol for water?', options: { A: 'H2O', B: 'CO2', C: 'NaCl', D: 'O2' }, correctAnswer: 'A' },
  { id: 'q4', questionNumber: 4, question: 'Who painted the Mona Lisa?', options: { A: 'Vincent van Gogh', B: 'Pablo Picasso', C: 'Leonardo da Vinci', D: 'Michelangelo' }, correctAnswer: 'C' },
  { id: 'q5', questionNumber: 5, question: 'What is the largest ocean on Earth?', options: { A: 'Atlantic', B: 'Indian', C: 'Arctic', D: 'Pacific' }, correctAnswer: 'D' },
  { id: 'q6', questionNumber: 6, question: 'Which country has the largest population?', options: { A: 'USA', B: 'India', C: 'China', D: 'Russia' }, correctAnswer: 'B' },
  { id: 'q7', questionNumber: 7, question: 'What is the square root of 144?', options: { A: '10', B: '11', C: '12', D: '13' }, correctAnswer: 'C' },
  { id: 'q8', questionNumber: 8, question: 'Which gas do plants absorb from the atmosphere?', options: { A: 'Oxygen', B: 'Nitrogen', C: 'Carbon Dioxide', D: 'Hydrogen' }, correctAnswer: 'C' },
  { id: 'q9', questionNumber: 9, question: 'What is the hardest natural substance on Earth?', options: { A: 'Gold', B: 'Iron', C: 'Diamond', D: 'Platinum' }, correctAnswer: 'C' },
  { id: 'q10', questionNumber: 10, question: 'Which year did World War II end?', options: { A: '1943', B: '1944', C: '1945', D: '1946' }, correctAnswer: 'C' },
];

const sampleAdmin = {
  id: 'admin-001',
  username: 'admin',
  email: 'admin@edu.com',
  password: 'admin123',
  role: 'admin',
  createdAt: new Date().toISOString(),
  profile: { firstName: 'Admin', lastName: 'User', institution: 'Education System' }
};

const sampleStudent = {
  id: 'student-001',
  username: 'student',
  email: 'student@edu.com',
  password: 'student123',
  role: 'student',
  createdAt: new Date().toISOString(),
  profile: { firstName: 'John', lastName: 'Doe', institution: 'University of Learning', grade: '12th Grade', phone: '+1 234 567 8900' }
};

const sampleAnswerKey = {
  id: 'key-001',
  title: 'General Knowledge Assessment',
  description: 'A comprehensive test covering geography, science, history, and mathematics.',
  subject: 'General Knowledge',
  totalQuestions: 10,
  passingScore: 60,
  questions: sampleQuestions,
  createdBy: 'admin-001',
  createdAt: new Date().toISOString(),
  updated: new Date().toISOString()
};

function initializeSampleData() {
  if (!storage.get(STORAGE_KEYS.USERS)) {
    storage.set(STORAGE_KEYS.USERS, [sampleAdmin, sampleStudent]);
  }
  if (!storage.get(STORAGE_KEYS.ANSWER_KEYS)) {
    storage.set(STORAGE_KEYS.ANSWER_KEYS, [sampleAnswerKey]);
  }
  if (!storage.get(STORAGE_KEYS.RESULTS)) {
    storage.set(STORAGE_KEYS.RESULTS, []);
  }
  if (!storage.get(STORAGE_KEYS.SETTINGS)) {
    storage.set(STORAGE_KEYS.SETTINGS, { theme: 'light', notifications: true, language: 'en' });
  }
}

// ==================== AUTHENTICATION ====================

function getCurrentUser() {
  const session = storage.get(STORAGE_KEYS.SESSION);
  if (!session) return null;
  if (new Date(session.expiresAt) < new Date()) {
    storage.remove(STORAGE_KEYS.SESSION);
    return null;
  }
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  return users.find(u => u.id === session.userId) || null;
}

function login(username, password) {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const user = users.find(u => u.username === username);
  if (!user) return { success: false, error: 'User not found' };
  if (user.password !== password) return { success: false, error: 'Invalid password' };

  const session = {
    userId: user.id,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };
  storage.set(STORAGE_KEYS.SESSION, session);
  return { success: true, user };
}

function signup(userData) {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  if (users.some(u => u.username === userData.username)) {
    return { success: false, error: 'Username already exists' };
  }
  if (users.some(u => u.email === userData.email)) {
    return { success: false, error: 'Email already registered' };
  }

  const newUser = {
    id: generateId(),
    ...userData,
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  storage.set(STORAGE_KEYS.USERS, users);

  const session = {
    userId: newUser.id,
    token: generateToken(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };
  storage.set(STORAGE_KEYS.SESSION, session);
  return { success: true, user: newUser };
}

function logout() {
  storage.remove(STORAGE_KEYS.SESSION);
  router.navigate('/');
}

function updateUser(userId, updates) {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const index = users.findIndex(u => u.id === userId);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    storage.set(STORAGE_KEYS.USERS, users);
  }
}

// ==================== TOAST NOTIFICATIONS ====================

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      ${type === 'success' ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' :
        type === 'error' ? '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>' :
        type === 'warning' ? '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' :
        '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'}
    </svg>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

// ==================== THEME MANAGEMENT ====================

function initTheme() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light' };
  applyTheme(settings.theme);
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function toggleTheme() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light' };
  settings.theme = settings.theme === 'light' ? 'dark' : 'light';
  storage.set(STORAGE_KEYS.SETTINGS, settings);
  applyTheme(settings.theme);
  showToast(`${settings.theme === 'dark' ? 'Dark' : 'Light'} mode enabled`, 'info');
}

// ==================== ICONS ====================

const icons = {
  menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  dashboard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  file: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
  clipboard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>',
  users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  settings: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  logout: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  upload: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
  download: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  edit: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
  trash: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  eye: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  award: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>',
  trophy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  trending: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
  calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  filter: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>',
  sortAsc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 5 5 12"/></svg>',
  sortDesc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
  sun: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
  moon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  save: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  graduationCap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
  star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
};

// ==================== ROUTER ====================

const router = {
  currentPage: null,
  navigate: function(path) {
    history.pushState(null, '', path);
    this.handleRoute();
  },
  handleRoute: function() {
    const path = window.location.pathname;
    const user = getCurrentUser();

    // Public routes
    if (path === '/' || path === '/login') {
      if (user) {
        this.navigate(user.role === 'admin' ? '/admin' : '/student');
        return;
      }
      this.renderPage('login');
      return;
    }

    if (path === '/signup') {
      if (user) {
        this.navigate(user.role === 'admin' ? '/admin' : '/student');
        return;
      }
      this.renderPage('signup');
      return;
    }

    // Protected routes - Student
    if (path.startsWith('/student')) {
      if (!user) {
        this.navigate('/login');
        return;
      }
      if (user.role !== 'student') {
        this.navigate('/admin');
        return;
      }
      const subPath = path.replace('/student', '') || '/';
      switch (subPath) {
        case '/': this.renderPage('student-dashboard'); break;
        case '/assess': this.renderPage('student-assess'); break;
        case '/results': this.renderPage('student-results'); break;
        case '/profile': this.renderPage('student-profile'); break;
        case '/settings': this.renderPage('student-settings'); break;
        default: this.renderPage('student-dashboard');
      }
      return;
    }

    // Protected routes - Admin
    if (path.startsWith('/admin')) {
      if (!user) {
        this.navigate('/login');
        return;
      }
      if (user.role !== 'admin') {
        this.navigate('/student');
        return;
      }
      const subPath = path.replace('/admin', '') || '/';
      switch (subPath) {
        case '/': this.renderPage('admin-dashboard'); break;
        case '/keys': this.renderPage('admin-keys'); break;
        case '/results': this.renderPage('admin-results'); break;
        case '/students': this.renderPage('admin-students'); break;
        case '/leaderboard': this.renderPage('admin-leaderboard'); break;
        case '/settings': this.renderPage('admin-settings'); break;
        default: this.renderPage('admin-dashboard');
      }
      return;
    }

    // Default redirect
    this.navigate('/');
  },
  renderPage: function(page) {
    this.currentPage = page;
    const app = document.getElementById('app');

    switch (page) {
      case 'login':
        app.innerHTML = renderLoginPage();
        initLoginPage();
        break;
      case 'signup':
        app.innerHTML = renderSignupPage();
        initSignupPage();
        break;
      case 'student-dashboard':
        app.innerHTML = renderStudentLayout('dashboard', renderStudentDashboard());
        initDashboard();
        initStudentDashboard();
        break;
      case 'student-assess':
        app.innerHTML = renderStudentLayout('assess', renderAssessmentPage());
        initDashboard();
        initAssessmentPage();
        break;
      case 'student-results':
        app.innerHTML = renderStudentLayout('results', renderStudentResultsPage());
        initDashboard();
        initStudentResultsPage();
        break;
      case 'student-profile':
        app.innerHTML = renderStudentLayout('profile', renderStudentProfilePage());
        initDashboard();
        initStudentProfilePage();
        break;
      case 'student-settings':
        app.innerHTML = renderStudentLayout('settings', renderStudentSettingsPage());
        initDashboard();
        initStudentSettingsPage();
        break;
      case 'admin-dashboard':
        app.innerHTML = renderAdminLayout('dashboard', renderAdminDashboard());
        initDashboard();
        initAdminDashboard();
        break;
      case 'admin-keys':
        app.innerHTML = renderAdminLayout('keys', renderAnswerKeysPage());
        initDashboard();
        initAnswerKeysPage();
        break;
      case 'admin-results':
        app.innerHTML = renderAdminLayout('results', renderAdminResultsPage());
        initDashboard();
        initAdminResultsPage();
        break;
      case 'admin-students':
        app.innerHTML = renderAdminLayout('students', renderAdminStudentsPage());
        initDashboard();
        initAdminStudentsPage();
        break;
      case 'admin-leaderboard':
        app.innerHTML = renderAdminLayout('leaderboard', renderLeaderboardPage());
        initDashboard();
        initLeaderboardPage();
        break;
      case 'admin-settings':
        app.innerHTML = renderAdminLayout('settings', renderAdminSettingsPage());
        initDashboard();
        initAdminSettingsPage();
        break;
    }
  }
};

// ==================== PAGE RENDERERS ====================

function renderLoginPage() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light' };
  return `
    <div class="auth-container ${settings.theme === 'dark' ? 'dark' : ''}">
      <div class="auth-card fade-in">
        <div class="auth-header">
          <div class="auth-logo">${icons.graduationCap}</div>
          <h1 class="auth-title">Welcome Back</h1>
          <p class="auth-subtitle">Sign in to continue your assessments</p>
        </div>
        <form id="login-form">
          <div class="form-group">
            <label class="form-label">Username</label>
            <div class="input-icon-wrapper">
              <span class="input-icon">${icons.user}</span>
              <input type="text" class="form-input" id="username" placeholder="Enter your username" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <div class="input-icon-wrapper">
              <span class="input-icon">${icons.settings}</span>
              <input type="password" class="form-input" id="password" placeholder="Enter your password" required>
            </div>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 0.5rem;">
            Sign In
          </button>
        </form>
        <div class="auth-footer">
          Don't have an account? <a href="#" onclick="router.navigate('/signup')">Sign up</a>
        </div>
        <div class="demo-credentials">
          <p>Demo Credentials</p>
          <div class="demo-grid">
            <div class="demo-card">
              <p>Admin</p>
              <p>admin / admin123</p>
            </div>
            <div class="demo-card">
              <p>Student</p>
              <p>student / student123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSignupPage() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light' };
  return `
    <div class="auth-container ${settings.theme === 'dark' ? 'dark' : ''}">
      <div class="auth-card fade-in">
        <div class="auth-header">
          <div class="auth-logo">${icons.graduationCap}</div>
          <h1 class="auth-title">Create Account</h1>
          <p class="auth-subtitle">Join to start your MCQ assessments</p>
        </div>
        <form id="signup-form">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
            <div class="form-group">
              <label class="form-label">First Name</label>
              <input type="text" class="form-input" id="firstName" placeholder="First name" required>
            </div>
            <div class="form-group">
              <label class="form-label">Last Name</label>
              <input type="text" class="form-input" id="lastName" placeholder="Last name" required>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Username</label>
            <input type="text" class="form-input" id="username" placeholder="Choose a username" required>
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="email" placeholder="your@email.com" required>
          </div>
          <div class="form-group">
            <label class="form-label">Role</label>
            <select class="form-input form-select" id="role">
              <option value="student">Student</option>
              <option value="admin">Admin/Teacher</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" id="password" placeholder="Create a password" required>
          </div>
          <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <input type="password" class="form-input" id="confirmPassword" placeholder="Confirm your password" required>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">
            Create Account
          </button>
        </form>
        <div class="auth-footer">
          Already have an account? <a href="#" onclick="router.navigate('/')">Sign in</a>
        </div>
      </div>
    </div>
  `;
}

function renderSidebar(activeNav, role) {
  const user = getCurrentUser();
  const studentLinks = [
    { path: '/student', icon: 'dashboard', label: 'Dashboard' },
    { path: '/student/assess', icon: 'clipboard', label: 'Take Assessment' },
    { path: '/student/results', icon: 'file', label: 'My Results' },
    { path: '/student/profile', icon: 'user', label: 'Profile' },
    { path: '/student/settings', icon: 'settings', label: 'Settings' },
  ];

  const adminLinks = [
    { path: '/admin', icon: 'dashboard', label: 'Dashboard' },
    { path: '/admin/keys', icon: 'file', label: 'Answer Keys' },
    { path: '/admin/results', icon: 'clipboard', label: 'All Results' },
    { path: '/admin/students', icon: 'users', label: 'Students' },
    { path: '/admin/leaderboard', icon: 'award', label: 'Leaderboard' },
    { path: '/admin/settings', icon: 'settings', label: 'Settings' },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-logo">${icons.graduationCap}</div>
        <span class="sidebar-title">MCQ Grader</span>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-section">
          <div class="nav-section-title">Navigation</div>
          ${links.map(link => `
            <a class="nav-link ${activeNav === link.path.split('/').pop() || (activeNav === 'dashboard' && link.path.split('/').pop() === '') ? 'active' : ''}"
               onclick="router.navigate('${link.path}')">
              ${icons[link.icon]}
              <span>${link.label}</span>
            </a>
          `).join('')}
        </div>
        <div class="nav-section">
          <div class="nav-section-title">Theme</div>
          <a class="nav-link" onclick="toggleTheme(); router.handleRoute();">
            ${icons.moon}
            <span>Dark Mode</span>
          </a>
        </div>
      </nav>
      <div class="sidebar-footer">
        <div class="user-info">
          <div class="user-avatar">${icons.user}</div>
          <div class="user-details">
            <div class="user-name">${user?.profile?.firstName || 'User'} ${user?.profile?.lastName || ''}</div>
            <div class="user-role">${user?.role || 'user'}</div>
          </div>
        </div>
        <button class="btn btn-secondary" style="width: 100%;" onclick="logout()">
          ${icons.logout}
          <span>Logout</span>
        </button>
      </div>
    </aside>
  `;
}

function renderHeader() {
  return `
    <header class="header">
      <button class="menu-toggle" onclick="toggleSidebar()">
        ${icons.menu}
      </button>
      <div class="header-date">
        ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
    </header>
  `;
}

function renderStudentLayout(activeNav, content) {
  return `
    ${renderSidebar(activeNav, 'student')}
    <main class="main-content">
      ${renderHeader()}
      <div class="page-content">
        ${content}
      </div>
    </main>
  `;
}

function renderAdminLayout(activeNav, content) {
  return `
    ${renderSidebar(activeNav, 'admin')}
    <main class="main-content">
      ${renderHeader()}
      <div class="page-content">
        ${content}
      </div>
    </main>
  `;
}

// ==================== STUDENT PAGES ====================

function renderStudentDashboard() {
  const user = getCurrentUser();
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const userResults = results.filter(r => r.studentId === user.id);
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];

  const stats = {
    totalAssessments: userResults.length,
    averageScore: userResults.length ? Math.round(userResults.reduce((sum, r) => sum + r.percentage, 0) / userResults.length) : 0,
    passed: userResults.filter(r => r.passed).length,
    bestScore: userResults.length ? Math.max(...userResults.map(r => r.percentage)) : 0
  };

  return `
    <div class="page-header fade-in">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h1 class="page-title">Welcome back, ${user?.profile?.firstName || 'Student'}!</h1>
          <p class="page-subtitle">Track your progress and take new assessments</p>
        </div>
        <button class="btn btn-primary" onclick="router.navigate('/student/assess')">
          ${icons.file}
          Take Assessment
        </button>
      </div>
    </div>

    <div class="stats-grid fade-in">
      <div class="stat-card">
        <div class="stat-icon primary">${icons.clipboard}</div>
        <div>
          <div class="stat-label">Assessments</div>
          <div class="stat-value">${stats.totalAssessments}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon accent">${icons.trending}</div>
        <div>
          <div class="stat-label">Average Score</div>
          <div class="stat-value">${stats.averageScore}%</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon accent">${icons.check}</div>
        <div>
          <div class="stat-label">Passed</div>
          <div class="stat-value">${stats.passed}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow">${icons.trophy}</div>
        <div>
          <div class="stat-label">Best Score</div>
          <div class="stat-value">${stats.bestScore}%</div>
        </div>
      </div>
    </div>

    <div class="card fade-in">
      <div class="card-header">
        <h3 class="card-title">Performance Trend</h3>
      </div>
      <div class="chart-container">
        <canvas id="performanceChart"></canvas>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem;">
      <div class="card fade-in">
        <div class="card-header">
          <h3 class="card-title">Available Assessments</h3>
          ${icons.book}
        </div>
        <div style="max-height: 300px; overflow-y: auto;">
          ${answerKeys.slice(0, 3).map(key => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 0.5rem;">
              <div>
                <p style="font-weight: 500; color: var(--text-primary);">${key.title}</p>
                <p style="font-size: 0.875rem; color: var(--text-muted);">${key.totalQuestions} questions | Pass: ${key.passingScore}%</p>
              </div>
              <button class="btn btn-outline btn-sm" onclick="router.navigate('/student/assess')">Start</button>
            </div>
          `).join('') || '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No assessments available</p>'}
        </div>
      </div>

      <div class="card fade-in">
        <div class="card-header">
          <h3 class="card-title">Recent Results</h3>
          <a href="#" onclick="router.navigate('/student/results')" style="font-size: 0.875rem; color: var(--primary-500);">View all</a>
        </div>
        <div style="max-height: 300px; overflow-y: auto;">
          ${userResults.slice(-5).reverse().map(result => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 0.5rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                ${result.passed ? '<span style="color: var(--accent-500);">' + icons.check + '</span>' : '<span style="color: var(--red-500);">' + icons.x + '</span>'}
                <div>
                  <p style="font-weight: 500; color: var(--text-primary);">${result.answerKeyTitle}</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted);">${new Date(result.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>
              <div style="text-align: right;">
                <p style="font-weight: 700; font-size: 1.25rem; color: ${result.passed ? 'var(--accent-600)' : 'var(--red-600)'};">${result.percentage}%</p>
                <p style="font-size: 0.75rem; color: var(--text-muted);">${result.correctAnswers}/${result.totalQuestions}</p>
              </div>
            </div>
          `).join('') || '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No results yet</p>'}
        </div>
      </div>
    </div>
  `;
}

function renderAssessmentPage() {
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];

  return `
    <div class="page-header fade-in">
      <h1 class="page-title">Take Assessment</h1>
      <p class="page-subtitle">Upload your answers or fill them in manually</p>
    </div>

    <div class="card fade-in">
      <div class="card-header">
        <h3 class="card-title">Select Assessment</h3>
      </div>
      <select class="form-input form-select" id="assessment-select">
        <option value="">Choose an assessment...</option>
        ${answerKeys.map(key => `<option value="${key.id}">${key.title} (${key.totalQuestions} questions)</option>`).join('')}
      </select>
    </div>

    <div class="card fade-in" id="upload-section" style="display: none;">
      <div class="card-header">
        <h3 class="card-title">Upload Answer File (Optional)</h3>
      </div>
      <div class="file-upload" id="file-upload">
        <input type="file" id="file-input" accept=".json">
        ${icons.upload}
        <p style="margin-top: 0.5rem; color: var(--text-primary); font-weight: 500;">Drop your JSON file here or click to browse</p>
        <p style="font-size: 0.875rem; color: var(--text-muted);">Expected format: { "answers": [{ "questionNumber": 1, "selectedAnswer": "A" }] }</p>
      </div>
    </div>

    <div class="card fade-in" id="questions-section" style="display: none;">
      <div class="card-header">
        <h3 class="card-title">Answer Questions</h3>
        <span id="answer-count" style="color: var(--text-muted);">0/0 answered</span>
      </div>
      <div id="questions-container"></div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
        <div id="remaining-status" style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted);"></div>
        <button class="btn btn-primary" id="submit-btn" onclick="submitAssessment()" disabled>
          ${icons.send}
          Submit Assessment
        </button>
      </div>
    </div>

    <div class="card fade-in" style="background: rgba(59, 130, 246, 0.1); border-color: var(--primary-300);">
      <h4 style="color: var(--primary-600); margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
        ${icons.file}
        JSON File Format Example
      </h4>
      <pre style="font-size: 0.875rem; background: var(--bg-primary); padding: 1rem; border-radius: 8px; overflow-x: auto;">
{
  "answers": [
    { "questionNumber": 1, "selectedAnswer": "A" },
    { "questionNumber": 2, "selectedAnswer": "B" }
  ]
}</pre>
    </div>
  `;
}

function renderStudentResultsPage() {
  const user = getCurrentUser();
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const userResults = results.filter(r => r.studentId === user.id).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return `
    <div class="page-header fade-in">
      <h1 class="page-title">My Results</h1>
      <p class="page-subtitle">View all your assessment results and detailed feedback</p>
    </div>

    <div class="search-bar fade-in">
      <div class="search-input-wrapper">
        <span class="search-icon">${icons.search}</span>
        <input type="text" class="form-input" id="search-results" placeholder="Search by assessment name...">
      </div>
      <select class="form-input form-select" id="filter-status" style="width: auto;">
        <option value="all">All Results</option>
        <option value="passed">Passed Only</option>
        <option value="failed">Failed Only</option>
      </select>
    </div>

    <div id="results-container">
      ${userResults.map(result => renderResultCard(result, false)).join('') || '<div class="empty-state fade-in">' + icons.clipboard + '<p>No results yet</p></div>'}
    </div>

    <div class="modal-overlay" id="result-modal">
      <div class="modal" style="max-width: 800px;">
        <div class="modal-header">
          <h3 class="modal-title" id="modal-title">Result Details</h3>
          <button class="modal-close" onclick="closeResultModal()">${icons.close}</button>
        </div>
        <div class="modal-body" id="modal-body"></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeResultModal()">Close</button>
          <button class="btn btn-primary" id="modal-pdf-btn">${icons.download} PDF</button>
        </div>
      </div>
    </div>
  `;
}

function renderResultCard(result, showStudent = true) {
  return `
    <div class="card fade-in result-card" data-id="${result.id}" data-passed="${result.passed}" style="cursor: pointer;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: ${result.passed ? 'var(--accent-100)' : 'rgba(239, 68, 68, 0.2)'};">
            ${result.passed ? '<span style="color: var(--accent-600);">' + icons.check + '</span>' : '<span style="color: var(--red-600);">' + icons.x + '</span>'}
          </div>
          <div>
            <h4 style="font-weight: 600; color: var(--text-primary);">${result.answerKeyTitle}</h4>
            ${showStudent ? `<p style="font-size: 0.875rem; color: var(--text-muted);">${result.studentName}</p>` : ''}
            <p style="font-size: 0.75rem; color: var(--text-muted);">${icons.calendar} ${new Date(result.submittedAt).toLocaleDateString()}</p>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <div style="text-align: right;">
            <p style="font-size: 1.5rem; font-weight: 700; color: ${result.passed ? 'var(--accent-600)' : 'var(--red-600)'};">${result.percentage}%</p>
            <span class="badge ${result.passed ? 'badge-success' : 'badge-danger'}">${result.passed ? 'PASSED' : 'FAILED'}</span>
          </div>
          <button class="btn btn-icon view-result-btn" onclick="event.stopPropagation(); viewResult('${result.id}')">${icons.eye}</button>
        </div>
      </div>
    </div>
  `;
}

function renderStudentProfilePage() {
  const user = getCurrentUser();

  return `
    <div class="page-header fade-in" style="max-width: 800px; margin: 0 auto;">
      <h1 class="page-title">My Profile</h1>
      <p class="page-subtitle">Manage your personal information</p>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <div style="display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem;">
        <div style="width: 96px; height: 96px; border-radius: 16px; background: var(--primary-100); display: flex; align-items: center; justify-content: center;">
          <span style="font-size: 2.5rem; color: var(--primary-600);">${icons.user}</span>
        </div>
        <div>
          <h2 style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${user?.profile?.firstName || 'User'} ${user?.profile?.lastName || ''}</h2>
          <p style="color: var(--text-muted); text-transform: capitalize;">${user?.role || 'user'}</p>
          <p style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.25rem;">${icons.calendar} Joined ${new Date(user?.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <form id="profile-form">
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
          <div class="form-group">
            <label class="form-label">First Name</label>
            <input type="text" class="form-input" id="firstName" value="${user?.profile?.firstName || ''}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Last Name</label>
            <input type="text" class="form-input" id="lastName" value="${user?.profile?.lastName || ''}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-input" id="email" value="${user?.email || ''}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input type="tel" class="form-input" id="phone" value="${user?.profile?.phone || ''}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Institution</label>
            <input type="text" class="form-input" id="institution" value="${user?.profile?.institution || ''}" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Grade/Year</label>
            <input type="text" class="form-input" id="grade" value="${user?.profile?.grade || ''}" disabled>
          </div>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
          <button type="button" class="btn btn-primary" id="edit-profile-btn">Edit Profile</button>
        </div>
      </form>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <h3 style="font-weight: 600; color: var(--text-primary); margin-bottom: 1rem;">Account Information</h3>
      <div style="display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
        <span style="color: var(--text-muted);">Username</span>
        <span style="font-weight: 500; color: var(--text-primary);">${user?.username}</span>
      </div>
      <div style="display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
        <span style="color: var(--text-muted);">Role</span>
        <span class="badge badge-info" style="text-transform: capitalize;">${user?.role}</span>
      </div>
      <div style="display: flex; justify-content: space-between; padding: 0.75rem 0;">
        <span style="color: var(--text-muted);">Account ID</span>
        <span style="font-family: monospace; font-size: 0.875rem; color: var(--text-secondary);">${user?.id}</span>
      </div>
    </div>
  `;
}

function renderStudentSettingsPage() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light', notifications: true };

  return `
    <div class="page-header fade-in" style="max-width: 800px; margin: 0 auto;">
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">Customize your application preferences</p>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <div style="padding: 1.5rem; border-bottom: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(251, 191, 36, 0.2); display: flex; align-items: center; justify-content: center;">
              ${settings.theme === 'dark' ? icons.moon : icons.sun}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Appearance</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">${settings.theme === 'dark' ? 'Dark mode is active' : 'Light mode is active'}</p>
            </div>
          </div>
          <div class="toggle-switch ${settings.theme === 'dark' ? 'active' : ''}" onclick="toggleTheme(); router.handleRoute();"></div>
        </div>
      </div>

      <div style="padding: 1.5rem; border-bottom: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600);">
              ${icons.clipboard}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Notifications</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">${settings.notifications ? 'Enabled' : 'Disabled'}</p>
            </div>
          </div>
          <div class="toggle-switch ${settings.notifications ? 'active' : ''}" onclick="toggleNotifications()"></div>
        </div>
      </div>

      <div style="padding: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--accent-100); display: flex; align-items: center; justify-content: center; color: var(--accent-600);">
              ${icons.book}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Language</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">Select your preferred language</p>
            </div>
          </div>
          <select class="form-input form-select" style="width: 120px;" onchange="updateLanguage(this.value)">
            <option value="en" ${settings.language === 'en' ? 'selected' : ''}>English</option>
            <option value="es" ${settings.language === 'es' ? 'selected' : ''}>Spanish</option>
            <option value="fr" ${settings.language === 'fr' ? 'selected' : ''}>French</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto; background: var(--bg-tertiary);">
      <p style="font-size: 0.875rem; color: var(--text-muted); text-align: center;">
        MCQ Grading System v1.0.0<br>
        Built for educational excellence
      </p>
    </div>
  `;
}

// ==================== ADMIN PAGES ====================

function renderAdminDashboard() {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];

  const stats = {
    totalStudents: users.filter(u => u.role === 'student').length,
    totalAssessments: results.length,
    averageScore: results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0,
    highestScore: results.length ? Math.max(...results.map(r => r.percentage)) : 0
  };

  return `
    <div class="page-header fade-in">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h1 class="page-title">Admin Dashboard</h1>
          <p class="page-subtitle">Monitor student performance and manage assessments</p>
        </div>
        <button class="btn btn-primary" onclick="router.navigate('/admin/keys')">
          ${icons.file}
          Create Assessment
        </button>
      </div>
    </div>

    <div class="stats-grid fade-in">
      <div class="stat-card">
        <div class="stat-icon primary">${icons.users}</div>
        <div>
          <div class="stat-label">Total Students</div>
          <div class="stat-value">${stats.totalStudents}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon accent">${icons.clipboard}</div>
        <div>
          <div class="stat-label">Assessments</div>
          <div class="stat-value">${stats.totalAssessments}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon primary">${icons.trending}</div>
        <div>
          <div class="stat-label">Average Score</div>
          <div class="stat-value">${stats.averageScore}%</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon yellow">${icons.trophy}</div>
        <div>
          <div class="stat-label">Best Score</div>
          <div class="stat-value">${stats.highestScore}%</div>
        </div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 1.5rem;">
      <div class="card fade-in">
        <div class="card-header">
          <h3 class="card-title">Score Distribution</h3>
        </div>
        <div class="chart-container">
          <canvas id="scoreChart"></canvas>
        </div>
      </div>

      <div class="card fade-in">
        <div class="card-header">
          <h3 class="card-title">Assessment Usage</h3>
        </div>
        <div class="chart-container">
          <canvas id="usageChart"></canvas>
        </div>
      </div>
    </div>

    <div class="card fade-in">
      <div class="card-header">
        <h3 class="card-title">Recent Results</h3>
        <a href="#" onclick="router.navigate('/admin/results')" style="font-size: 0.875rem; color: var(--primary-500);">View all</a>
      </div>
      <div>
        ${results.slice(-5).reverse().map(result => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 0.5rem;">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
              ${result.passed ? '<span style="color: var(--accent-500);">' + icons.check + '</span>' : '<span style="color: var(--red-500);">' + icons.x + '</span>'}
              <div>
                <p style="font-weight: 500; color: var(--text-primary);">${result.studentName}</p>
                <p style="font-size: 0.875rem; color: var(--text-muted);">${result.answerKeyTitle}</p>
              </div>
            </div>
            <div style="text-align: right;">
              <p style="font-size: 1.25rem; font-weight: 700; color: ${result.passed ? 'var(--accent-600)' : 'var(--red-600)'};">${result.percentage}%</p>
              <p style="font-size: 0.75rem; color: var(--text-muted);">${new Date(result.submittedAt).toLocaleDateString()}</p>
            </div>
          </div>
        `).join('') || '<p style="text-align: center; color: var(--text-muted); padding: 2rem;">No results yet</p>'}
      </div>
    </div>
  `;
}

function renderAnswerKeysPage() {
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];

  return `
    <div class="page-header fade-in">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h1 class="page-title">Answer Keys</h1>
          <p class="page-subtitle">Create and manage assessment answer keys</p>
        </div>
        <button class="btn btn-primary" onclick="openAnswerKeyModal()">
          ${icons.plus}
          Create Answer Key
        </button>
      </div>
    </div>

    <div class="search-bar fade-in">
      <div class="search-input-wrapper" style="flex: 1;">
        <span class="search-icon">${icons.search}</span>
        <input type="text" class="form-input" id="search-keys" placeholder="Search by title or subject...">
      </div>
    </div>

    <div id="keys-container">
      ${answerKeys.length > 0 ? answerKeys.map(key => `
        <div class="card fade-in" data-id="${key.id}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600);">
                ${icons.book}
              </div>
              <div>
                <h4 style="font-weight: 600; color: var(--text-primary);">${key.title}</h4>
                <div style="display: flex; gap: 0.5rem; margin-top: 0.25rem;">
                  <span class="badge badge-info">${key.subject}</span>
                  <span style="font-size: 0.875rem; color: var(--text-muted);">${key.totalQuestions} questions</span>
                  <span style="font-size: 0.875rem; color: var(--text-muted);">Pass: ${key.passingScore}%</span>
                </div>
              </div>
            </div>
            <div style="display: flex; gap: 0.5rem;">
              <button class="btn btn-secondary btn-sm" onclick="editAnswerKey('${key.id}')">
                ${icons.edit}
                Edit
              </button>
              <button class="btn btn-danger btn-sm" onclick="deleteAnswerKey('${key.id}')">
                ${icons.trash}
                Delete
              </button>
            </div>
          </div>
          <p style="font-size: 0.875rem; color: var(--text-muted); margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">${key.description}</p>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">Last updated: ${new Date(key.updated).toLocaleString()}</p>
        </div>
      `).join('') : `
        <div class="card empty-state fade-in">
          ${icons.file}
          <p>No answer keys yet. Create your first assessment.</p>
        </div>
      `}
    </div>

    <div class="modal-overlay" id="key-modal">
      <div class="modal" style="max-width: 800px; max-height: 95vh;">
        <div class="modal-header">
          <h3 class="modal-title" id="key-modal-title">Create Answer Key</h3>
          <button class="modal-close" onclick="closeAnswerKeyModal()">${icons.close}</button>
        </div>
        <div class="modal-body" style="max-height: calc(95vh - 140px); overflow-y: auto;">
          <form id="key-form">
            <input type="hidden" id="key-id">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label class="form-label">Title *</label>
                <input type="text" class="form-input" id="key-title" required>
              </div>
              <div class="form-group">
                <label class="form-label">Subject</label>
                <input type="text" class="form-input" id="key-subject" placeholder="e.g., Mathematics">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea class="form-input form-textarea" id="key-description" rows="2" placeholder="Brief description"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Passing Score (%)</label>
              <input type="number" class="form-input" id="key-passing" value="60" min="0" max="100" style="width: 120px;">
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin: 1.5rem 0 1rem;">
              <h4 style="font-weight: 600; color: var(--text-primary);">Questions</h4>
              <button type="button" class="btn btn-secondary btn-sm" onclick="addQuestion()">
                ${icons.plus}
                Add Question
              </button>
            </div>
            <div id="questions-list"></div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeAnswerKeyModal()">Cancel</button>
          <button class="btn btn-primary" onclick="saveAnswerKey()">${icons.save} Save</button>
        </div>
      </div>
    </div>
  `;
}

function renderAdminResultsPage() {
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];

  return `
    <div class="page-header fade-in">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <h1 class="page-title">All Results</h1>
          <p class="page-subtitle">View and manage all student assessment results</p>
        </div>
        ${results.length > 0 ? `<button class="btn btn-primary" onclick="exportAllResults()">${icons.download} Export All (CSV)</button>` : ''}
      </div>
    </div>

    <div class="search-bar fade-in">
      <div class="search-input-wrapper" style="flex: 1;">
        <span class="search-icon">${icons.search}</span>
        <input type="text" class="form-input" id="search-admin-results" placeholder="Search by student name or assessment...">
      </div>
      <select class="form-input form-select" id="filter-admin-status" style="width: auto;">
        <option value="all">All Results</option>
        <option value="passed">Passed Only</option>
        <option value="failed">Failed Only</option>
      </select>
      <select class="form-input form-select" id="sort-admin" style="width: auto;">
        <option value="date">Sort by Date</option>
        <option value="score">Sort by Score</option>
        <option value="name">Sort by Name</option>
      </select>
    </div>

    <div class="table-container fade-in">
      <table class="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Assessment</th>
            <th style="text-align: center;">Score</th>
            <th style="text-align: center;">Status</th>
            <th>Date</th>
            <th style="text-align: center;">Actions</th>
          </tr>
        </thead>
        <tbody id="results-table-body">
          ${results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(result => `
            <tr data-id="${result.id}" data-passed="${result.passed}">
              <td style="font-weight: 500;">${result.studentName}</td>
              <td style="color: var(--text-secondary);">${result.answerKeyTitle}</td>
              <td style="text-align: center;"><span style="font-weight: 500;">${result.correctAnswers}/${result.totalQuestions}</span> <span style="color: var(--text-muted);">(${result.percentage}%)</span></td>
              <td style="text-align: center;">
                <span class="badge ${result.passed ? 'badge-success' : 'badge-danger'}">${result.passed ? 'Passed' : 'Failed'}</span>
              </td>
              <td style="color: var(--text-muted);">${new Date(result.submittedAt).toLocaleDateString()}</td>
              <td style="text-align: center;">
                <button class="btn btn-icon" onclick="viewResult('${result.id}')">${icons.eye}</button>
                <button class="btn btn-icon" onclick="deleteResult('${result.id}')" style="color: var(--red-500);">${icons.trash}</button>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No results yet</td></tr>'}
        </tbody>
      </table>
    </div>

    <div class="modal-overlay" id="result-modal">
      <div class="modal" style="max-width: 800px;">
        <div class="modal-header">
          <h3 class="modal-title" id="modal-title">Result Details</h3>
          <button class="modal-close" onclick="closeResultModal()">${icons.close}</button>
        </div>
        <div class="modal-body" id="modal-body"></div>
        <div class="modal-footer">
          <button class="btn btn-danger" id="modal-delete-btn">${icons.trash} Delete</button>
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-secondary" onclick="closeResultModal()">Close</button>
            <button class="btn btn-primary" id="modal-pdf-btn">${icons.download} PDF</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAdminStudentsPage() {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const students = users.filter(u => u.role === 'student');

  return `
    <div class="page-header fade-in">
      <h1 class="page-title">Students</h1>
      <p class="page-subtitle">View all registered students and their performance</p>
    </div>

    <div class="search-bar fade-in">
      <div class="search-input-wrapper" style="flex: 1;">
        <span class="search-icon">${icons.search}</span>
        <input type="text" class="form-input" id="search-students" placeholder="Search students by name, username, or email...">
      </div>
    </div>

    <div id="students-container">
      ${students.length > 0 ? students.map(student => {
        const results = (storage.get(STORAGE_KEYS.RESULTS) || []).filter(r => r.studentId === student.id);
        const stats = {
          totalAssessments: results.length,
          averageScore: results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0,
          passed: results.filter(r => r.passed).length
        };

        return `
          <div class="card fade-in student-card" data-id="${student.id}" style="cursor: pointer;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600); font-size: 1.25rem; font-weight: 700;">
                  ${(student.profile?.firstName || 'U')[0]}${(student.profile?.lastName || '')[0]}
                </div>
                <div>
                  <h4 style="font-weight: 600; color: var(--text-primary);">${student.profile?.firstName || 'Unknown'} ${student.profile?.lastName || ''}</h4>
                  <p style="font-size: 0.875rem; color: var(--text-muted);">@${student.username}</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted);">${student.email}</p>
                </div>
              </div>
              <div style="display: grid; grid-template-columns: repeat(3, 80px); gap: 1rem; text-align: center;">
                <div>
                  <p style="font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">${stats.totalAssessments}</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted);">Tests</p>
                </div>
                <div>
                  <p style="font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">${stats.averageScore}%</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted);">Avg</p>
                </div>
                <div>
                  <p style="font-size: 1.25rem; font-weight: 700; color: var(--accent-600);">${stats.passed}</p>
                  <p style="font-size: 0.75rem; color: var(--text-muted);">Passed</p>
                </div>
              </div>
            </div>
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color); font-size: 0.75rem; color: var(--text-muted);">
              ${icons.calendar} Joined ${new Date(student.createdAt).toLocaleDateString()}
              ${student.profile?.institution ? `<span style="margin-left: 1rem;">Institution: ${student.profile.institution}</span>` : ''}
            </div>
          </div>
        `;
      }).join('') : `
        <div class="card empty-state fade-in">
          ${icons.users}
          <p>No students registered yet</p>
        </div>
      `}
    </div>

    <div class="modal-overlay" id="student-modal">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title" id="student-modal-title">Student Details</h3>
          <button class="modal-close" onclick="closeStudentModal()">${icons.close}</button>
        </div>
        <div class="modal-body" id="student-modal-body"></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeStudentModal()">Close</button>
        </div>
      </div>
    </div>
  `;
}

function renderLeaderboardPage() {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const students = users.filter(u => u.role === 'student');

  const leaderboard = students.map(student => {
    const results = (storage.get(STORAGE_KEYS.RESULTS) || []).filter(r => r.studentId === student.id);
    return {
      student,
      totalAssessments: results.length,
      averageScore: results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0,
      passed: results.filter(r => r.passed).length,
      totalPoints: results.length * (results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0)
    };
  }).sort((a, b) => b.totalPoints - a.totalPoints);

  return `
    <div class="page-header fade-in">
      <h1 class="page-title">Leaderboard</h1>
      <p class="page-subtitle">Top performing students based on assessments</p>
    </div>

    ${leaderboard.length >= 3 ? `
      <div class="leaderboard-podium fade-in">
        <div class="podium-card silver">
          <p style="text-align: right;">${icons.trophy}</p>
          <p style="font-size: 2rem; font-weight: 700; color: #9ca3af;">#2</p>
          <div class="podium-avatar">${leaderboard[1]?.student?.profile?.firstName?.[0] || 'U'}${leaderboard[1]?.student?.profile?.lastName?.[0] || ''}</div>
          <p class="podium-name">${leaderboard[1]?.student?.profile?.firstName || 'Unknown'} ${leaderboard[1]?.student?.profile?.lastName || ''}</p>
          <div class="podium-stats">
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[1]?.averageScore || 0}%</p>
              <p class="podium-stat-label">Avg Score</p>
            </div>
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[1]?.passed || 0}</p>
              <p class="podium-stat-label">Passed</p>
            </div>
          </div>
        </div>
        <div class="podium-card gold">
          <p style="text-align: center;">${icons.trophy}</p>
          <p style="font-size: 2rem; font-weight: 700; color: #fbbf24;">#1</p>
          <div class="podium-avatar">${leaderboard[0]?.student?.profile?.firstName?.[0] || 'U'}${leaderboard[0]?.student?.profile?.lastName?.[0] || ''}</div>
          <p class="podium-name">${leaderboard[0]?.student?.profile?.firstName || 'Unknown'} ${leaderboard[0]?.student?.profile?.lastName || ''}</p>
          <div class="podium-stats">
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[0]?.averageScore || 0}%</p>
              <p class="podium-stat-label">Avg Score</p>
            </div>
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[0]?.passed || 0}</p>
              <p class="podium-stat-label">Passed</p>
            </div>
          </div>
        </div>
        <div class="podium-card bronze">
          <p style="text-align: left;">${icons.trophy}</p>
          <p style="font-size: 2rem; font-weight: 700; color: #d97706;">#3</p>
          <div class="podium-avatar">${leaderboard[2]?.student?.profile?.firstName?.[0] || 'U'}${leaderboard[2]?.student?.profile?.lastName?.[0] || ''}</div>
          <p class="podium-name">${leaderboard[2]?.student?.profile?.firstName || 'Unknown'} ${leaderboard[2]?.student?.profile?.lastName || ''}</p>
          <div class="podium-stats">
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[2]?.averageScore || 0}%</p>
              <p class="podium-stat-label">Avg Score</p>
            </div>
            <div class="podium-stat">
              <p class="podium-stat-value">${leaderboard[2]?.passed || 0}</p>
              <p class="podium-stat-label">Passed</p>
            </div>
          </div>
        </div>
      </div>
    ` : ''}

    <div class="card fade-in">
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th style="width: 60px;">Rank</th>
              <th>Student</th>
              <th style="text-align: center;">Tests</th>
              <th style="text-align: center;">Avg Score</th>
              <th style="text-align: center;">Passed</th>
              <th style="text-align: center;">Points</th>
            </tr>
          </thead>
          <tbody>
            ${leaderboard.map((entry, index) => `
              <tr>
                <td style="text-align: center; font-weight: 700; color: var(--text-primary);">#${index + 1}</td>
                <td>
                  <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--bg-tertiary); display: flex; align-items: center; justify-content: center; color: var(--text-secondary);">
                      ${(entry.student?.profile?.firstName || 'U')[0]}${(entry.student?.profile?.lastName || '')[0]}
                    </div>
                    <div>
                      <p style="font-weight: 500; color: var(--text-primary);">${entry.student?.profile?.firstName || 'Unknown'} ${entry.student?.profile?.lastName || ''}</p>
                      <p style="font-size: 0.875rem; color: var(--text-muted);">@${entry.student?.username || ''}</p>
                    </div>
                  </div>
                </td>
                <td style="text-align: center; font-weight: 500;">${entry.totalAssessments}</td>
                <td style="text-align: center;"><span style="font-weight: 700; color: ${entry.averageScore >= 70 ? 'var(--accent-600)' : entry.averageScore >= 50 ? 'var(--yellow-600)' : 'var(--red-600)'};">${entry.averageScore}%</span></td>
                <td style="text-align: center; font-weight: 500; color: var(--accent-600);">${entry.passed}</td>
                <td style="text-align: center;"><span style="display: flex; align-items: center; justify-content: center; gap: 0.25rem;"><span style="color: var(--yellow-500);">${icons.star}</span> <span style="font-weight: 700;">${entry.totalPoints}</span></span></td>
              </tr>
            `).join('') || '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No students registered yet</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card fade-in">
      <h4 style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.75rem;">How Points Are Calculated</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
        <div style="display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <span style="color: var(--primary-600);">${icons.trending}</span>
          <div>
            <p style="font-weight: 500; color: var(--text-primary);">Average Score</p>
            <p style="font-size: 0.875rem; color: var(--text-muted);">Performance across all tests</p>
          </div>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <span style="color: var(--primary-600);">${icons.clipboard}</span>
          <div>
            <p style="font-weight: 500; color: var(--text-primary);">Total Tests</p>
            <p style="font-size: 0.875rem; color: var(--text-muted);">Number of assessments taken</p>
          </div>
        </div>
        <div style="display: flex; align-items: flex-start; gap: 0.75rem; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <span style="color: var(--primary-600);">${icons.star}</span>
          <div>
            <p style="font-weight: 500; color: var(--text-primary);">Total Points</p>
            <p style="font-size: 0.875rem; color: var(--text-muted);">Avg Score x Total Tests</p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAdminSettingsPage() {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light', notifications: true };

  return `
    <div class="page-header fade-in" style="max-width: 800px; margin: 0 auto;">
      <h1 class="page-title">Admin Settings</h1>
      <p class="page-subtitle">Manage system preferences and data</p>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <h4 style="font-weight: 600; color: var(--text-primary); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
        ${icons.clipboard}
        System Statistics
      </h4>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem;">
        <div style="text-align: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <p style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${users.length}</p>
          <p style="font-size: 0.875rem; color: var(--text-muted);">Users</p>
        </div>
        <div style="text-align: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <p style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${answerKeys.length}</p>
          <p style="font-size: 0.875rem; color: var(--text-muted);">Answer Keys</p>
        </div>
        <div style="text-align: center; padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
          <p style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">${results.length}</p>
          <p style="font-size: 0.875rem; color: var(--text-muted);">Results</p>
        </div>
      </div>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <div style="padding: 1.5rem; border-bottom: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: rgba(251, 191, 36, 0.2); display: flex; align-items: center; justify-content: center;">
              ${settings.theme === 'dark' ? icons.moon : icons.sun}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Appearance</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">${settings.theme === 'dark' ? 'Dark mode is active' : 'Light mode is active'}</p>
            </div>
          </div>
          <div class="toggle-switch ${settings.theme === 'dark' ? 'active' : ''}" onclick="toggleTheme(); router.handleRoute();"></div>
        </div>
      </div>

      <div style="padding: 1.5rem; border-bottom: 1px solid var(--border-color);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600);">
              ${icons.clipboard}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Notifications</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">${settings.notifications ? 'Enabled' : 'Disabled'}</p>
            </div>
          </div>
          <div class="toggle-switch ${settings.notifications ? 'active' : ''}" onclick="toggleNotifications()"></div>
        </div>
      </div>

      <div style="padding: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--accent-100); display: flex; align-items: center; justify-content: center; color: var(--accent-600);">
              ${icons.book}
            </div>
            <div>
              <h4 style="font-weight: 500; color: var(--text-primary);">Language</h4>
              <p style="font-size: 0.875rem; color: var(--text-muted);">Select your preferred language</p>
            </div>
          </div>
          <select class="form-input form-select" style="width: 120px;" onchange="updateLanguage(this.value)">
            <option value="en" ${settings.language === 'en' ? 'selected' : ''}>English</option>
            <option value="es" ${settings.language === 'es' ? 'selected' : ''}>Spanish</option>
            <option value="fr" ${settings.language === 'fr' ? 'selected' : ''}>French</option>
          </select>
        </div>
      </div>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto;">
      <h4 style="font-weight: 600; color: var(--text-primary); margin-bottom: 1rem;">Data Management</h4>
      <div style="space-y: 0.75rem;">
        <button class="btn btn-secondary" style="width: 100%; justify-content: space-between; background: rgba(234, 179, 8, 0.1); border: 1px solid rgba(234, 179, 8, 0.3);" onclick="clearAllResults()">
          <div style="text-align: left;">
            <p style="font-weight: 500; color: var(--yellow-600);">Clear All Results</p>
            <p style="font-size: 0.875rem; color: var(--text-muted);">Remove all assessment data while keeping users and answer keys</p>
          </div>
          <span>Clear</span>
        </button>
        <button class="btn btn-danger" style="width: 100%; justify-content: space-between; margin-top: 0.75rem;" onclick="resetAllData()">
          <div style="text-align: left;">
            <p style="font-weight: 500;">Reset All Data</p>
            <p style="font-size: 0.875rem; opacity: 0.8;">Warning: This will delete everything and restore default sample data</p>
          </div>
          <span>Reset</span>
        </button>
      </div>
    </div>

    <div class="card fade-in" style="max-width: 800px; margin: 0 auto; background: var(--bg-tertiary);">
      <p style="font-size: 0.875rem; color: var(--text-muted); text-align: center;">
        MCQ Grading System v1.0.0<br>
        Administrator Control Panel
      </p>
    </div>
  `;
}

// ==================== PAGE INITIALIZERS ====================

function initLoginPage() {
  const form = document.getElementById('login-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const result = login(username, password);
    if (result.success) {
      showToast('Login successful!', 'success');
      router.navigate(result.user.role === 'admin' ? '/admin' : '/student');
    } else {
      showToast(result.error, 'error');
    }
  });
}

function initSignupPage() {
  const form = document.getElementById('signup-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    const userData = {
      username: document.getElementById('username').value,
      email: document.getElementById('email').value,
      password: password,
      role: document.getElementById('role').value,
      profile: {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value
      }
    };
    const result = signup(userData);
    if (result.success) {
      showToast('Account created successfully!', 'success');
      router.navigate(result.user.role === 'admin' ? '/admin' : '/student');
    } else {
      showToast(result.error, 'error');
    }
  });
}

function initDashboard() {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.querySelector('.main-content');

  // Check if sidebar should be open on mobile
  if (window.innerWidth <= 1024) {
    sidebar.classList.remove('open');
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
}

function initStudentDashboard() {
  const user = getCurrentUser();
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const userResults = results.filter(r => r.studentId === user.id).slice(-10);

  if (userResults.length > 0) {
    const ctx = document.getElementById('performanceChart');
    if (ctx) {
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: userResults.map((_, i) => `Test ${i + 1}`),
          datasets: [{
            label: 'Score',
            data: userResults.map(r => r.percentage),
            borderColor: getComputedStyle(document.documentElement).getPropertyValue('--primary-600').trim() || '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: true,
            tension: 0.3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, max: 100 }
          }
        }
      });
    }
  }
}

let currentAssessment = null;
let currentAnswers = {};

function initAssessmentPage() {
  const select = document.getElementById('assessment-select');
  select.addEventListener('change', () => {
    const keyId = select.value;
    if (keyId) {
      loadAssessment(keyId);
    } else {
      document.getElementById('upload-section').style.display = 'none';
      document.getElementById('questions-section').style.display = 'none';
      currentAssessment = null;
    }
  });

  const fileInput = document.getElementById('file-input');
  const fileUpload = document.getElementById('file-upload');

  fileUpload.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', handleFileUpload);
}

function loadAssessment(keyId) {
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
  currentAssessment = answerKeys.find(k => k.id === keyId);
  currentAnswers = {};

  document.getElementById('upload-section').style.display = 'block';
  document.getElementById('questions-section').style.display = 'block';

  renderQuestions();
}

function renderQuestions() {
  const container = document.getElementById('questions-container');
  container.innerHTML = currentAssessment.questions.map(q => `
    <div class="question-card">
      <span class="question-number">${q.questionNumber}</span>
      <span class="question-text">${q.question}</span>
      <div class="options-grid">
        ${['A', 'B', 'C', 'D'].map(opt => `
          <button type="button" class="option-btn ${currentAnswers[q.questionNumber] === opt ? 'selected' : ''}"
                  onclick="selectAnswer(${q.questionNumber}, '${opt}')">
            <span class="option-letter">${opt}</span>
            <span>${q.options[opt]}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `).join('');

  updateAnswerCount();
}

function selectAnswer(questionNumber, answer) {
  currentAnswers[questionNumber] = answer;
  renderQuestions();
}

function updateAnswerCount() {
  const count = Object.keys(currentAnswers).length;
  const total = currentAssessment.totalQuestions;
  document.getElementById('answer-count').textContent = `${count}/${total} answered`;
  document.getElementById('submit-btn').disabled = count < total;
  document.getElementById('remaining-status').innerHTML = count === total
    ? `<span style="color: var(--accent-500);">${icons.check}</span><span>All questions answered</span>`
    : `<span style="color: var(--yellow-500);">${icons.filter}</span><span>${total - count} questions remaining</span>`;
}

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.answers && Array.isArray(data.answers)) {
        const newAnswers = {};
        data.answers.forEach(ans => {
          if (ans.questionNumber && ans.selectedAnswer) {
            newAnswers[ans.questionNumber] = ans.selectedAnswer;
          }
        });
        currentAnswers = { ...currentAnswers, ...newAnswers };
        renderQuestions();
        showToast(`Loaded ${data.answers.length} answers from file`, 'success');
        document.getElementById('file-upload').classList.add('has-file');
      } else {
        showToast('Invalid JSON format', 'error');
      }
    } catch {
      showToast('Failed to parse JSON file', 'error');
    }
  };
  reader.readAsText(file);
}

function submitAssessment() {
  if (!currentAssessment || Object.keys(currentAnswers).length < currentAssessment.totalQuestions) {
    showToast('Please answer all questions', 'warning');
    return;
  }

  const user = getCurrentUser();
  const feedback = currentAssessment.questions.map(q => ({
    questionNumber: q.questionNumber,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    studentAnswer: currentAnswers[q.questionNumber] || null,
    isCorrect: currentAnswers[q.questionNumber] === q.correctAnswer
  }));

  const correctAnswers = feedback.filter(f => f.isCorrect).length;
  const wrongAnswers = feedback.length - correctAnswers;
  const percentage = Math.round((correctAnswers / currentAssessment.totalQuestions) * 100);
  const passed = percentage >= currentAssessment.passingScore;

  const result = {
    id: generateId(),
    studentId: user.id,
    studentName: `${user.profile.firstName} ${user.profile.lastName}`,
    answerKeyId: currentAssessment.id,
    answerKeyTitle: currentAssessment.title,
    answers: Object.entries(currentAnswers).map(([num, ans]) => ({
      questionNumber: parseInt(num),
      selectedAnswer: ans
    })),
    totalQuestions: currentAssessment.totalQuestions,
    correctAnswers,
    wrongAnswers,
    percentage,
    passed,
    feedback,
    submittedAt: new Date().toISOString(),
    gradedAt: new Date().toISOString()
  };

  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  results.push(result);
  storage.set(STORAGE_KEYS.RESULTS, results);

  showToast(pass ? `Congratulations! You passed with ${percentage}%` : `Assessment completed. Score: ${percentage}%`, passed ? 'success' : 'warning');

  currentAssessment = null;
  currentAnswers = {};
  document.getElementById('assessment-select').value = '';
  document.getElementById('upload-section').style.display = 'none';
  document.getElementById('questions-section').style.display = 'none';
  document.getElementById('file-upload').classList.remove('has-file');

  router.navigate('/student/results');
}

function initStudentResultsPage() {
  const searchInput = document.getElementById('search-results');
  const filterSelect = document.getElementById('filter-status');

  const filterResults = () => {
    const query = searchInput.value.toLowerCase();
    const status = filterSelect.value;
    const user = getCurrentUser();
    let results = storage.get(STORAGE_KEYS.RESULTS) || [];
    results = results.filter(r => r.studentId === user.id);
    if (query) {
      results = results.filter(r => r.answerKeyTitle.toLowerCase().includes(query));
    }
    if (status !== 'all') {
      results = results.filter(r => status === 'passed' ? r.passed : !r.passed);
    }
    const container = document.getElementById('results-container');
    container.innerHTML = results.length > 0
      ? results.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).map(r => renderResultCard(r, false)).join('')
      : '<div class="empty-state fade-in">' + icons.clipboard + '<p>No results match your filters</p></div>';

    initResultCards();
  };

  searchInput.addEventListener('input', filterResults);
  filterSelect.addEventListener('change', filterResults);
  initResultCards();
}

function initResultCards() {
  document.querySelectorAll('.result-card').forEach(card => {
    card.addEventListener('click', () => {
      viewResult(card.dataset.id);
    });
  });
}

let currentViewResult = null;

function viewResult(resultId) {
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  currentViewResult = results.find(r => r.id === resultId);
  if (!currentViewResult) return;

  const modal = document.getElementById('result-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalPdfBtn = document.getElementById('modal-pdf-btn');
  const modalDeleteBtn = document.getElementById('modal-delete-btn');

  modalTitle.textContent = currentViewResult.answerKeyTitle;
  modalBody.innerHTML = `
    <div style="text-align: center; margin-bottom: 1.5rem;">
      <p style="font-size: 3rem; font-weight: 700; color: ${currentViewResult.passed ? 'var(--accent-600)' : 'var(--red-600)'};">${currentViewResult.percentage}%</p>
      <span class="badge ${currentViewResult.passed ? 'badge-success' : 'badge-danger'}">${currentViewResult.passed ? 'PASSED' : 'FAILED'}</span>
      <p style="color: var(--text-muted); margin-top: 0.5rem;">Student: ${currentViewResult.studentName}</p>
    </div>
    <div class="result-summary">
      <div class="summary-item">
        <div class="summary-value">${currentViewResult.totalQuestions}</div>
        <div class="summary-label">Total</div>
      </div>
      <div class="summary-item correct">
        <div class="summary-value">${currentViewResult.correctAnswers}</div>
        <div class="summary-label">Correct</div>
      </div>
      <div class="summary-item wrong">
        <div class="summary-value">${currentViewResult.wrongAnswers}</div>
        <div class="summary-label">Wrong</div>
      </div>
    </div>
    <h4 style="font-weight: 600; color: var(--text-primary); margin: 1.5rem 0 1rem;">Question Details</h4>
    <div style="max-height: 400px; overflow-y: auto;">
      ${currentViewResult.feedback.map(f => `
        <div style="padding: 1rem; border-radius: 8px; border-left: 4px solid ${f.isCorrect ? 'var(--accent-500)' : 'var(--red-500)'}; background: ${f.isCorrect ? 'var(--accent-50)' : 'rgba(239, 68, 68, 0.1)'}; margin-bottom: 0.75rem;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <p style="font-weight: 500; color: var(--text-primary);"><span style="color: var(--text-muted); margin-right: 0.5rem;">Q${f.questionNumber}.</span>${f.question}</p>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-top: 0.75rem;">
                ${['A', 'B', 'C', 'D'].map(opt => `
                  <div style="padding: 0.5rem; border-radius: 4px; font-size: 0.875rem;
                              background: ${opt === f.correctAnswer ? 'var(--accent-100)' : opt === f.studentAnswer && !f.isCorrect ? 'rgba(239, 68, 68, 0.2)' : 'var(--bg-tertiary)'};
                              color: ${opt === f.correctAnswer ? 'var(--accent-700)' : opt === f.studentAnswer && !f.isCorrect ? 'var(--red-600)' : 'var(--text-primary)'};">
                    <strong>${opt}.</strong> ${f.options[opt]}
                    ${opt === f.correctAnswer ? ' ✓' : ''}${opt === f.studentAnswer && !f.isCorrect ? ' ✗' : ''}
                  </div>
                `).join('')}
              </div>
            </div>
            ${f.isCorrect ? '<span style="color: var(--accent-500);">' + icons.check + '</span>' : '<span style="color: var(--red-500);">' + icons.x + '</span>'}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  modalPdfBtn.onclick = () => exportResultPDF(currentViewResult);
  if (modalDeleteBtn) {
    modalDeleteBtn.onclick = () => {
      if (confirm('Delete this result?')) {
        deleteResult(currentViewResult.id);
        closeResultModal();
      }
    };
  }

  modal.classList.add('active');
}

function closeResultModal() {
  document.getElementById('result-modal').classList.remove('active');
  currentViewResult = null;
}

function exportResultPDF(result) {
  const element = document.createElement('div');
  element.innerHTML = `
    <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px; margin: 0 auto;">
      <h1 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">MCQ Assessment Report</h1>
      <div style="margin: 20px 0;">
        <p><strong>Student:</strong> ${result.studentName}</p>
        <p><strong>Assessment:</strong> ${result.answerKeyTitle}</p>
        <p><strong>Date:</strong> ${new Date(result.submittedAt).toLocaleString()}</p>
      </div>
      <div style="background: ${result.passed ? '#ecfdf5' : '#fef2f2'}; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2 style="margin: 0 0 10px 0;">Results Summary</h2>
        <p style="font-size: 32px; font-weight: bold; margin: 0;">${result.percentage}% - ${result.passed ? 'PASSED' : 'FAILED'}</p>
        <div style="display: flex; gap: 20px; margin-top: 15px;">
          <span>Correct: ${result.correctAnswers}</span>
          <span>Wrong: ${result.wrongAnswers}</span>
          <span>Total: ${result.totalQuestions}</span>
        </div>
      </div>
      <h2 style="margin-top: 30px;">Detailed Feedback</h2>
      ${result.feedback.map(f => `
        <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin: 10px 0; border-left: 4px solid ${f.isCorrect ? '#10b981' : '#ef4444'};">
          <p style="font-weight: bold; margin: 0 0 10px 0;">Q${f.questionNumber}. ${f.question}</p>
          <p style="margin: 5px 0; color: ${f.isCorrect ? '#059669' : '#dc2626'};">
            Your Answer: ${f.studentAnswer || 'Not Answered'} ${f.isCorrect ? '✓' : '✗'}
          </p>
          ${!f.isCorrect ? `<p style="margin: 5px 0; color: #059669;">Correct Answer: ${f.correctAnswer}</p>` : ''}
        </div>
      `).join('')}
    </div>
  `;

  html2pdf().set({
    margin: 10,
    filename: `${result.answerKeyTitle.replace(/\s+/g, '_')}_report.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(element).save();

  showToast('PDF downloaded', 'success');
}

function initStudentProfilePage() {
  const editBtn = document.getElementById('edit-profile-btn');
  const inputs = document.querySelectorAll('#profile-form input');
  let isEditing = false;

  editBtn.addEventListener('click', () => {
    isEditing = !isEditing;
    inputs.forEach(input => {
      input.disabled = !isEditing;
      if (isEditing) {
        input.style.background = 'var(--bg-primary)';
      } else {
        input.style.background = 'var(--bg-tertiary)';
      }
    });

    if (isEditing) {
      editBtn.textContent = 'Save Changes';
      editBtn.classList.remove('btn-primary');
      editBtn.classList.add('btn-success');
    } else {
      const user = getCurrentUser();
      const updatedUser = {
        ...user,
        email: document.getElementById('email').value,
        profile: {
          ...user.profile,
          firstName: document.getElementById('firstName').value,
          lastName: document.getElementById('lastName').value,
          phone: document.getElementById('phone').value,
          institution: document.getElementById('institution').value,
          grade: document.getElementById('grade').value
        }
      };
      updateUser(user.id, updatedUser);
      showToast('Profile updated successfully', 'success');
      editBtn.textContent = 'Edit Profile';
      editBtn.classList.remove('btn-success');
      editBtn.classList.add('btn-primary');
    }
  });
}

function initStudentSettingsPage() {
  // Settings are handled inline
}

function toggleNotifications() {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light', notifications: true };
  settings.notifications = !settings.notifications;
  storage.set(STORAGE_KEYS.SETTINGS, settings);
  showToast(settings.notifications ? 'Notifications enabled' : 'Notifications disabled', 'info');
  router.handleRoute();
}

function updateLanguage(lang) {
  const settings = storage.get(STORAGE_KEYS.SETTINGS) || { theme: 'light', notifications: true };
  settings.language = lang;
  storage.set(STORAGE_KEYS.SETTINGS, settings);
  showToast('Language updated', 'success');
}

// ==================== ADMIN PAGE INITIALIZERS ====================

function initAdminDashboard() {
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const answerKeys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];

  // Score Distribution Chart
  const scoreRanges = [
    { range: '0-20%', min: 0, max: 20 },
    { range: '21-40%', min: 21, max: 40 },
    { range: '41-60%', min: 41, max: 60 },
    { range: '61-80%', min: 61, max: 80 },
    { range: '81-100%', min: 81, max: 100 }
  ];

  const distribution = scoreRanges.map(r => ({
    range: r.range,
    count: results.filter(res => res.percentage >= r.min && res.percentage <= r.max).length
  }));

  const scoreCtx = document.getElementById('scoreChart');
  if (scoreCtx) {
    new Chart(scoreCtx, {
      type: 'bar',
      data: {
        labels: distribution.map(d => d.range),
        datasets: [{
          label: 'Students',
          data: distribution.map(d => d.count),
          backgroundColor: ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#10b981']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } }
      }
    });
  }

  // Usage Chart
  const usage = answerKeys.map(key => ({
    title: key.title.substring(0, 15) + '...',
    count: results.filter(r => r.answerKeyId === key.id).length
  })).filter(u => u.count > 0);

  const usageCtx = document.getElementById('usageChart');
  if (usageCtx && usage.length > 0) {
    new Chart(usageCtx, {
      type: 'doughnut',
      data: {
        labels: usage.map(u => u.title),
        datasets: [{
          data: usage.map(u => u.count),
          backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    });
  }
}

let editingKeyId = null;
let questionCount = 0;

function initAnswerKeysPage() {
  const searchInput = document.getElementById('search-keys');
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase();
    const keys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
    const filtered = keys.filter(k => k.title.toLowerCase().includes(query) || k.subject?.toLowerCase().includes(query));
    const container = document.getElementById('keys-container');
    container.innerHTML = filtered.length > 0 ? filtered.map(key => `
      <div class="card fade-in" data-id="${key.id}">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600);">
              ${icons.book}
            </div>
            <div>
              <h4 style="font-weight: 600; color: var(--text-primary);">${key.title}</h4>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.25rem;">
                <span class="badge badge-info">${key.subject}</span>
                <span style="font-size: 0.875rem; color: var(--text-muted);">${key.totalQuestions} questions</span>
              </div>
            </div>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <button class="btn btn-secondary btn-sm" onclick="editAnswerKey('${key.id}')">${icons.edit} Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteAnswerKey('${key.id}')">${icons.trash} Delete</button>
          </div>
        </div>
      </div>
    `).join('') : '<div class="card empty-state fade-in">' + icons.file + '<p>No matching answer keys</p></div>';
  });
}

function openAnswerKeyModal() {
  editingKeyId = null;
  questionCount = 1;
  document.getElementById('key-modal-title').textContent = 'Create Answer Key';
  document.getElementById('key-id').value = '';
  document.getElementById('key-title').value = '';
  document.getElementById('key-subject').value = '';
  document.getElementById('key-description').value = '';
  document.getElementById('key-passing').value = '60';
  document.getElementById('questions-list').innerHTML = renderQuestionField(1);
  document.getElementById('key-modal').classList.add('active');
}

function closeAnswerKeyModal() {
  document.getElementById('key-modal').classList.remove('active');
  editingKeyId = null;
}

function renderQuestionField(num, data = null) {
  return `
    <div class="question-field" data-num="${num}" style="background: var(--bg-tertiary); padding: 1rem; border-radius: 8px; margin-bottom: 0.75rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
        <span style="font-size: 0.875rem; font-weight: 500; color: var(--text-muted);">Question ${num}</span>
        <button type="button" class="btn btn-icon" onclick="removeQuestion(${num})" style="color: var(--red-500);">${icons.trash}</button>
      </div>
      <div class="form-group">
        <textarea class="form-input form-textarea" data-field="question" placeholder="Enter question text" rows="2">${data?.question || ''}</textarea>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem;">
        ${['A', 'B', 'C', 'D'].map(opt => `
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <input type="radio" name="correct-${num}" value="${opt}" ${data?.correctAnswer === opt ? 'checked' : ''} style="width: 18px; height: 18px;">
            <input type="text" class="form-input" data-field="option-${opt}" placeholder="Option ${opt}" value="${data?.options?.[opt] || ''}" style="font-size: 0.875rem;">
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function addQuestion() {
  questionCount++;
  const container = document.getElementById('questions-list');
  container.insertAdjacentHTML('beforeend', renderQuestionField(questionCount));
}

function removeQuestion(num) {
  if (document.querySelectorAll('.question-field').length <= 1) {
    showToast('At least one question is required', 'warning');
    return;
  }
  document.querySelector(`.question-field[data-num="${num}"]`).remove();
}

function editAnswerKey(keyId) {
  const keys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
  const key = keys.find(k => k.id === keyId);
  if (!key) return;

  editingKeyId = keyId;
  document.getElementById('key-modal-title').textContent = 'Edit Answer Key';
  document.getElementById('key-id').value = key.id;
  document.getElementById('key-title').value = key.title;
  document.getElementById('key-subject').value = key.subject || '';
  document.getElementById('key-description').value = key.description || '';
  document.getElementById('key-passing').value = key.passingScore || 60;

  questionCount = key.questions.length;
  document.getElementById('questions-list').innerHTML = key.questions.map((q, i) => renderQuestionField(i + 1, q)).join('');

  document.getElementById('key-modal').classList.add('active');
}

function saveAnswerKey() {
  const title = document.getElementById('key-title').value.trim();
  if (!title) {
    showToast('Title is required', 'error');
    return;
  }

  const questionFields = document.querySelectorAll('.question-field');
  const questions = [];

  questionFields.forEach((field, index) => {
    const question = field.querySelector('[data-field="question"]').value;
    const correctRadio = field.querySelector(`input[name="correct-${field.dataset.num}"]:checked`);
    const correctAnswer = correctRadio ? correctRadio.value : 'A';
    const options = {
      A: field.querySelector('[data-field="option-A"]').value,
      B: field.querySelector('[data-field="option-B"]').value,
      C: field.querySelector('[data-field="option-C"]').value,
      D: field.querySelector('[data-field="option-D"]').value
    };

    questions.push({
      id: generateId(),
      questionNumber: index + 1,
      question,
      options,
      correctAnswer
    });
  });

  const keyData = {
    id: editingKeyId || generateId(),
    title,
    subject: document.getElementById('key-subject').value,
    description: document.getElementById('key-description').value,
    passingScore: parseInt(document.getElementById('key-passing').value) || 60,
    totalQuestions: questions.length,
    questions,
    createdBy: getCurrentUser().id,
    createdAt: editingKeyId ? undefined : new Date().toISOString(),
    updated: new Date().toISOString()
  };

  const keys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
  if (editingKeyId) {
    const index = keys.findIndex(k => k.id === editingKeyId);
    if (index !== -1) {
      keyData.createdAt = keys[index].createdAt;
      keyData.createdBy = keys[index].createdBy;
      keys[index] = keyData;
    }
  } else {
    keys.push(keyData);
  }
  storage.set(STORAGE_KEYS.ANSWER_KEYS, keys);

  showToast(editingKeyId ? 'Answer key updated' : 'Answer key created', 'success');
  closeAnswerKeyModal();
  router.handleRoute();
}

function deleteAnswerKey(keyId) {
  if (!confirm('Are you sure you want to delete this answer key?')) return;

  const keys = storage.get(STORAGE_KEYS.ANSWER_KEYS) || [];
  storage.set(STORAGE_KEYS.ANSWER_KEYS, keys.filter(k => k.id !== keyId));
  showToast('Answer key deleted', 'success');
  router.handleRoute();
}

function initAdminResultsPage() {
  const searchInput = document.getElementById('search-admin-results');
  const filterSelect = document.getElementById('filter-admin-status');
  const sortSelect = document.getElementById('sort-admin');

  const filterResults = () => {
    const query = searchInput.value.toLowerCase();
    const status = filterSelect.value;
    const sortBy = sortSelect.value;
    let results = storage.get(STORAGE_KEYS.RESULTS) || [];

    if (query) {
      results = results.filter(r => r.studentName.toLowerCase().includes(query) || r.answerKeyTitle.toLowerCase().includes(query));
    }
    if (status !== 'all') {
      results = results.filter(r => status === 'passed' ? r.passed : !r.passed);
    }

    results.sort((a, b) => {
      if (sortBy === 'date') return new Date(b.submittedAt) - new Date(a.submittedAt);
      if (sortBy === 'score') return b.percentage - a.percentage;
      return a.studentName.localeCompare(b.studentName);
    });

    const body = document.getElementById('results-table-body');
    body.innerHTML = results.length > 0 ? results.map(result => `
      <tr data-id="${result.id}" data-passed="${result.passed}">
        <td style="font-weight: 500;">${result.studentName}</td>
        <td style="color: var(--text-secondary);">${result.answerKeyTitle}</td>
        <td style="text-align: center;"><span style="font-weight: 500;">${result.correctAnswers}/${result.totalQuestions}</span> <span style="color: var(--text-muted);">(${result.percentage}%)</span></td>
        <td style="text-align: center;">
          <span class="badge ${result.passed ? 'badge-success' : 'badge-danger'}">${result.passed ? 'Passed' : 'Failed'}</span>
        </td>
        <td style="color: var(--text-muted);">${new Date(result.submittedAt).toLocaleDateString()}</td>
        <td style="text-align: center;">
          <button class="btn btn-icon" onclick="viewResult('${result.id}')">${icons.eye}</button>
          <button class="btn btn-icon" onclick="deleteResult('${result.id}')" style="color: var(--red-500);">${icons.trash}</button>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">No results match your filters</td></tr>';
  };

  searchInput.addEventListener('input', filterResults);
  filterSelect.addEventListener('change', filterResults);
  sortSelect.addEventListener('change', filterResults);
}

function deleteResult(resultId) {
  if (!confirm('Delete this result?')) return;

  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  storage.set(STORAGE_KEYS.RESULTS, results.filter(r => r.id !== resultId));
  showToast('Result deleted', 'success');
  router.handleRoute();
}

function exportAllResults() {
  const results = storage.get(STORAGE_KEYS.RESULTS) || [];
  const csv = [
    ['Student Name', 'Assessment', 'Score', 'Percentage', 'Status', 'Date'].join(','),
    ...results.map(r => [r.studentName, r.answerKeyTitle, `${r.correctAnswers}/${r.totalQuestions}`, `${r.percentage}%`, r.passed ? 'Passed' : 'Failed', new Date(r.submittedAt).toLocaleDateString()].join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `all_results_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Results exported', 'success');
}

function initAdminStudentsPage() {
  const searchInput = document.getElementById('search-students');
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase();
    const users = storage.get(STORAGE_KEYS.USERS) || [];
    const filtered = users.filter(u => u.role === 'student' && (`${u.profile?.firstName} ${u.profile?.lastName} ${u.username} ${u.email}`).toLowerCase().includes(query));
    const container = document.getElementById('students-container');
    container.innerHTML = filtered.length > 0 ? filtered.map(student => {
      const results = (storage.get(STORAGE_KEYS.RESULTS) || []).filter(r => r.studentId === student.id);
      const stats = {
        totalAssessments: results.length,
        averageScore: results.length ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length) : 0,
        passed: results.filter(r => r.passed).length
      };
      return `
        <div class="card fade-in student-card" data-id="${student.id}" style="cursor: pointer;" onclick="viewStudent('${student.id}')">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--primary-100); display: flex; align-items: center; justify-content: center; color: var(--primary-600); font-size: 1.25rem; font-weight: 700;">
                ${(student.profile?.firstName || 'U')[0]}${(student.profile?.lastName || '')[0]}
              </div>
              <div>
                <h4 style="font-weight: 600; color: var(--text-primary);">${student.profile?.firstName || 'Unknown'} ${student.profile?.lastName || ''}</h4>
                <p style="font-size: 0.875rem; color: var(--text-muted);">@${student.username}</p>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(3, 80px); gap: 1rem; text-align: center;">
              <div>
                <p style="font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">${stats.totalAssessments}</p>
                <p style="font-size: 0.75rem; color: var(--text-muted);">Tests</p>
              </div>
              <div>
                <p style="font-size: 1.25rem; font-weight: 700; color: var(--text-primary);">${stats.averageScore}%</p>
                <p style="font-size: 0.75rem; color: var(--text-muted);">Avg</p>
              </div>
              <div>
                <p style="font-size: 1.25rem; font-weight: 700; color: var(--accent-600);">${stats.passed}</p>
                <p style="font-size: 0.75rem; color: var(--text-muted);">Passed</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('') : '<div class="card empty-state fade-in">' + icons.users + '<p>No matching students</p></div>';
  });

  document.querySelectorAll('.student-card').forEach(card => {
    card.addEventListener('click', () => viewStudent(card.dataset.id));
  });
}

function viewStudent(studentId) {
  const users = storage.get(STORAGE_KEYS.USERS) || [];
  const student = users.find(u => u.id === studentId);
  if (!student) return;

  const results = (storage.get(STORAGE_KEYS.RESULTS) || []).filter(r => r.studentId === studentId);
  const recent = results.slice(-5).reverse();

  document.getElementById('student-modal-title').textContent = `${student.profile?.firstName || 'Student'} ${student.profile?.lastName || ''}`;
  document.getElementById('student-modal-body').innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
      <div style="padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
        <p style="font-size: 0.875rem; color: var(--text-muted);">Email</p>
        <p style="font-weight: 500; color: var(--text-primary);">${student.email}</p>
      </div>
      <div style="padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
        <p style="font-size: 0.875rem; color: var(--text-muted);">Phone</p>
        <p style="font-weight: 500; color: var(--text-primary);">${student.profile?.phone || 'Not provided'}</p>
      </div>
      <div style="padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
        <p style="font-size: 0.875rem; color: var(--text-muted);">Institution</p>
        <p style="font-weight: 500; color: var(--text-primary);">${student.profile?.institution || 'Not provided'}</p>
      </div>
      <div style="padding: 1rem; background: var(--bg-tertiary); border-radius: 8px;">
        <p style="font-size: 0.875rem; color: var(--text-muted);">Grade</p>
        <p style="font-weight: 500; color: var(--text-primary);">${student.profile?.grade || 'Not provided'}</p>
      </div>
    </div>
    <h4 style="font-weight: 600; color: var(--text-primary); margin-bottom: 0.75rem;">Recent Results</h4>
    ${recent.length > 0 ? recent.map(r => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; background: var(--bg-tertiary); border-radius: 8px; margin-bottom: 0.5rem;">
        <span style="font-size: 0.875rem; color: var(--text-primary);">${r.answerKeyTitle}</span>
        <span style="font-weight: 700; color: ${r.passed ? 'var(--accent-600)' : 'var(--red-600)'};">${r.percentage}%</span>
      </div>
    `).join('') : '<p style="text-align: center; color: var(--text-muted); padding: 1rem;">No assessment results yet</p>'}
  `;

  document.getElementById('student-modal').classList.add('active');
}

function closeStudentModal() {
  document.getElementById('student-modal').classList.remove('active');
}

function initLeaderboardPage() {
  // Leaderboard is statically rendered
}

function initAdminSettingsPage() {
  // Settings are handled inline
}

function clearAllResults() {
  if (!confirm('This will clear all assessment results. Admin accounts and answer keys will be preserved. Continue?')) return;
  storage.set(STORAGE_KEYS.RESULTS, []);
  showToast('All results cleared', 'success');
  router.handleRoute();
}

function resetAllData() {
  if (!confirm('This will reset ALL data including users and answer keys. You will need to sign up again. Continue?')) return;
  storage.clear();
  showToast('All data reset', 'success');
  setTimeout(() => {
    initializeSampleData();
    router.navigate('/');
  }, 500);
}

// ==================== APP INITIALIZATION ====================

window.addEventListener('DOMContentLoaded', () => {
  initializeSampleData();
  initTheme();
  router.handleRoute();
});

window.addEventListener('popstate', () => {
  router.handleRoute();
});

// Expose functions to global scope for onclick handlers
window.router = router;
window.toggleSidebar = toggleSidebar;
window.toggleTheme = toggleTheme;
window.logout = logout;
window.selectAnswer = selectAnswer;
window.submitAssessment = submitAssessment;
window.viewResult = viewResult;
window.closeResultModal = closeResultModal;
window.openAnswerKeyModal = openAnswerKeyModal;
window.closeAnswerKeyModal = closeAnswerKeyModal;
window.addQuestion = addQuestion;
window.removeQuestion = removeQuestion;
window.editAnswerKey = editAnswerKey;
window.deleteAnswerKey = deleteAnswerKey;
window.saveAnswerKey = saveAnswerKey;
window.deleteResult = deleteResult;
window.exportAllResults = exportAllResults;
window.viewStudent = viewStudent;
window.closeStudentModal = closeStudentModal;
window.toggleNotifications = toggleNotifications;
window.updateLanguage = updateLanguage;
window.clearAllResults = clearAllResults;
window.resetAllData = resetAllData;
