// StudyLight api.js — SSE connection to /explain

const SUPPORT_EMAIL = 'support@studylight.app';

async function startExplainer(text) {
  showScreen('loading');
  maybeShowTicTacToe(text);

  // Reset progress bar
  const fill = document.getElementById('progress-bar-fill');
  const taskLabel = document.getElementById('progress-task');
  if (fill) fill.style.width = '0%';
  if (taskLabel) taskLabel.textContent = 'Starting...';

  let response;
  try {
    response = await fetch('/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
  } catch (err) {
    showError('network');
    return;
  }

  if (!response.ok) {
    showError('application');
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // keep incomplete line

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const jsonStr = line.slice(6).trim();
      if (!jsonStr) continue;

      let event;
      try {
        event = JSON.parse(jsonStr);
      } catch {
        continue;
      }

      if (event.type === 'progress') {
        if (fill) fill.style.width = event.percent + '%';
        if (taskLabel) taskLabel.textContent = event.task || '';

      } else if (event.type === 'result') {
        if (fill) fill.style.width = '100%';
        if (taskLabel) taskLabel.textContent = 'Done!';
        hideTicTacToe();
        state.summary = event.summary;
        state.sections = event.sections;
        showScreen('results');

      } else if (event.type === 'error') {
        hideTicTacToe();
        showError(event.kind);
        return;
      }
    }
  }
}

function showError(kind) {
  let message;
  if (kind === 'network') {
    message = 'Please check your internet connection and try again.';
  } else {
    message = `Something went wrong. Please email ${SUPPORT_EMAIL} for assistance.`;
  }
  alert(message);
  showScreen('input');
}

function maybeShowTicTacToe(text) {
  if (text.length > 2000) {
    showTicTacToe();
  }
}

function hideTicTacToe() {
  const container = document.getElementById('tictactoe-container');
  if (container) container.style.display = 'none';
}

function showTicTacToe() {
  const container = document.getElementById('tictactoe-container');
  if (container) container.style.display = 'block';
}
