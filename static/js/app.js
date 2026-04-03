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

  // Input screen — "Finished" button
  const btnFinishedFromInput = document.getElementById('btn-finished-from-input');
  if (btnFinishedFromInput) {
    btnFinishedFromInput.addEventListener('click', () => {
      document.getElementById('popup-finished').style.display = 'flex';
    });
  }

  // Input screen — character counter
  const textarea = document.getElementById('input-textarea');
  const charCount = document.getElementById('input-char-count');
  if (textarea && charCount) {
    textarea.addEventListener('input', () => {
      const len = textarea.value.length;
      charCount.textContent = len + ' character' + (len === 1 ? '' : 's');
    });
  }

  // Input screen — "Explain it to me" button
  const btnExplain = document.getElementById('btn-explain');
  if (btnExplain) {
    btnExplain.addEventListener('click', () => {
      const text = document.getElementById('input-textarea').value;
      const errorMsg = document.getElementById('input-error-msg');
      const result = validateInput(text);

      if (!result.valid) {
        if (result.error === 'empty') {
          // Flash placeholder red for 3 seconds
          const ta = document.getElementById('input-textarea');
          ta.placeholder = 'paste your text here';
          ta.classList.add('placeholder-error');
          setTimeout(() => {
            ta.classList.remove('placeholder-error');
            ta.placeholder = 'Paste your text here...';
          }, 3000);
        } else if (result.error === 'short') {
          errorMsg.textContent = 'Please add more text — we need at least 250 characters to generate a good explanation';
        }
        return;
      }

      // Clear any previous error
      errorMsg.textContent = '';
      state.originalText = text;
      startExplainer(text);
    });
  }
});
