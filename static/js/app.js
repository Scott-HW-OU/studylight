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

  // Populate results screen when navigating to it
  if (id === 'results') {
    const summaryEl = document.getElementById('results-summary');
    if (summaryEl) summaryEl.textContent = state.summary;
  }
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

function renderTextScreen() {
  // Populate original text
  const originalEl = document.getElementById('text-original');
  if (originalEl) originalEl.textContent = state.originalText;

  // Populate summary + sections
  const sectionsEl = document.getElementById('text-sections');
  if (!sectionsEl) return;
  sectionsEl.innerHTML = '';

  state.sections.forEach(section => {
    const div = document.createElement('div');
    div.style.marginBottom = '1.5rem';

    const heading = document.createElement('h3');
    heading.textContent = section.heading;
    heading.style.marginBottom = '0.5rem';

    const plainText = document.createElement('p');
    plainText.textContent = section.plain_text;
    plainText.style.lineHeight = '1.7';
    plainText.style.marginBottom = '0.75rem';
    plainText.style.color = 'var(--text-primary)';

    const analogy = document.createElement('blockquote');
    analogy.textContent = section.analogy;
    analogy.style.borderLeft = '3px solid var(--text-secondary)';
    analogy.style.paddingLeft = '1rem';
    analogy.style.color = 'var(--text-secondary)';
    analogy.style.fontStyle = 'italic';
    analogy.style.margin = '0';

    div.appendChild(heading);
    div.appendChild(plainText);
    div.appendChild(analogy);
    sectionsEl.appendChild(div);
  });
}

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
      const ta = document.getElementById('input-textarea');
      if (ta) ta.value = '';
      const cc = document.getElementById('input-char-count');
      if (cc) cc.textContent = '0 characters';
      const em = document.getElementById('input-error-msg');
      if (em) em.textContent = '';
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

  // Results screen — "Finished" button
  const btnFinishedFromResults = document.getElementById('btn-finished-from-results');
  if (btnFinishedFromResults) {
    btnFinishedFromResults.addEventListener('click', () => {
      document.getElementById('popup-finished').style.display = 'flex';
    });
  }

  // Results screen — navigate to text screen
  const btnGoText = document.getElementById('btn-go-text');
  if (btnGoText) {
    btnGoText.addEventListener('click', () => {
      renderTextScreen();
      showScreen('text');
    });
  }

  // Results screen — navigate to slideshow
  const btnGoSlideshow = document.getElementById('btn-go-slideshow');
  if (btnGoSlideshow) {
    btnGoSlideshow.addEventListener('click', () => {
      showScreen('slideshow');
      initSlideshow();
    });
  }

  // Text screen — "Finished" button
  const btnFinishedFromText = document.getElementById('btn-finished-from-text');
  if (btnFinishedFromText) {
    btnFinishedFromText.addEventListener('click', () => {
      document.getElementById('popup-finished').style.display = 'flex';
    });
  }

  // Text screen — "Back" button
  const btnBackFromText = document.getElementById('btn-back-from-text');
  if (btnBackFromText) {
    btnBackFromText.addEventListener('click', () => {
      showScreen('results');
    });
  }
});
