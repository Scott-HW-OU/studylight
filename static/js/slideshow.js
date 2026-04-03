// StudyLight slideshow.js — Web Speech API TTS and slide playback

let playbackState = {
  isPlaying: false,
  utterance: null
};

// Called from app.js when slideshow screen is shown
window.initSlideshow = function() {
  playbackState = { isPlaying: false, utterance: null };
  state.currentSlide = 0;

  // Populate original text card
  const originalEl = document.getElementById('slideshow-original');
  if (originalEl) originalEl.textContent = state.originalText;

  // Hide kokoro loader (not needed)
  const loader = document.getElementById('kokoro-loader');
  if (loader) loader.style.display = 'none';

  // Render first slide
  renderSlide(0);

  // Reset controls
  document.getElementById('btn-play').disabled = false;
  document.getElementById('btn-pause').disabled = true;
  document.getElementById('btn-back-slideshow').style.display = 'none';
};

function renderSlide(index) {
  if (!state.sections || index >= state.sections.length) return;
  const section = state.sections[index];
  const heading = document.getElementById('slide-heading');
  if (heading) heading.textContent = section.heading;

  const slide = document.getElementById('current-slide');
  if (slide) {
    slide.classList.remove('exit');
    slide.classList.add('active');
  }
}

function playSlide(index) {
  if (!state.sections || index >= state.sections.length) {
    // Loop complete
    document.getElementById('btn-back-slideshow').style.display = 'inline-block';
    document.getElementById('btn-play').disabled = false;
    document.getElementById('btn-pause').disabled = true;
    playbackState.isPlaying = false;
    state.currentSlide = 0;
    return;
  }

  renderSlide(index);

  const section = state.sections[index];
  const text = section.plain_text + ' ' + section.analogy;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  playbackState.utterance = utterance;
  playbackState.isPlaying = true;

  document.getElementById('btn-play').disabled = true;
  document.getElementById('btn-pause').disabled = false;

  utterance.onend = () => {
    if (!playbackState.isPlaying) return;

    // Fade out current slide
    const slide = document.getElementById('current-slide');
    if (slide) {
      slide.classList.remove('active');
      slide.classList.add('exit');
    }

    setTimeout(() => {
      state.currentSlide++;
      playSlide(state.currentSlide);
    }, 600);
  };

  window.speechSynthesis.speak(utterance);
}

// Wire up controls once DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnStop = document.getElementById('btn-stop');
  const btnBack = document.getElementById('btn-back-slideshow');

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      playSlide(state.currentSlide);
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        playbackState.isPlaying = false;
        btnPlay.disabled = false;
        btnPause.disabled = true;
      }
    });
  }

  if (btnStop) {
    btnStop.addEventListener('click', () => {
      window.speechSynthesis.cancel();
      playbackState.isPlaying = false;
      showScreen('results');
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', () => {
      window.speechSynthesis.cancel();
      showScreen('results');
    });
  }
});
