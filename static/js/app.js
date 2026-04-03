// StudyLight app.js — state, screen management, theme

const state = {
  originalText: '',
  summary: '',
  sections: [],
  currentSlide: 0,
  theme: 'dark'
};

// --- Screen management ---

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
  const target = document.getElementById('screen-' + id);
  if (target) target.style.display = 'flex';
}

// --- Theme ---

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(state.theme);
  localStorage.setItem('studylight-theme', state.theme);
}

function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.textContent = theme === 'dark' ? '🌙 Dark' : '☀️ Light';
  }
}

// --- State reset ---

function resetState() {
  state.originalText = '';
  state.summary = '';
  state.sections = [];
  state.currentSlide = 0;
}

// --- Input validation ---

function validateInput(text) {
  if (!text || text.trim().length === 0) {
    return { valid: false, error: 'empty' };
  }
  if (text.trim().length < 250) {
    return { valid: false, error: 'short' };
  }
  return { valid: true, error: '' };
}

// --- Init ---

document.addEventListener('DOMContentLoaded', () => {
  // Load saved theme
  const savedTheme = localStorage.getItem('studylight-theme') || 'dark';
  state.theme = savedTheme;
  applyTheme(savedTheme);

  // Theme toggle button
  const btnTheme = document.getElementById('btn-theme-toggle');
  if (btnTheme) btnTheme.addEventListener('click', toggleTheme);

  // Launch button → disclaimer popup
  const btnLaunch = document.getElementById('btn-launch');
  if (btnLaunch) {
    btnLaunch.addEventListener('click', () => {
      document.getElementById('popup-disclaimer').style.display = 'flex';
    });
  }

  // Disclaimer OK → go to input screen
  const btnDisclaimerOk = document.getElementById('btn-disclaimer-ok');
  if (btnDisclaimerOk) {
    btnDisclaimerOk.addEventListener('click', () => {
      document.getElementById('popup-disclaimer').style.display = 'none';
      showScreen('input');
    });
  }

  // Finished popup — Continue
  const btnFinishedContinue = document.getElementById('btn-finished-continue');
  if (btnFinishedContinue) {
    btnFinishedContinue.addEventListener('click', () => {
      document.getElementById('popup-finished').style.display = 'none';
      resetState();
      showScreen('input');
    });
  }

  // Finished popup — Cancel
  const btnFinishedCancel = document.getElementById('btn-finished-cancel');
  if (btnFinishedCancel) {
    btnFinishedCancel.addEventListener('click', () => {
      document.getElementById('popup-finished').style.display = 'none';
    });
  }
});
