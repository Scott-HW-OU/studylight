// StudyLight slideshow.js — kokoro-js TTS and slide playback

import { KokoroTTS } from 'https://cdn.jsdelivr.net/npm/kokoro-js@1.1.1/dist/kokoro.js';

let tts = null;
let playbackState = {
  isPlaying: false,
  currentAudio: null,
  nextAudio: null
};

// Called from app.js when slideshow screen is shown
window.initSlideshow = async function() {
  // Reset state
  playbackState = { isPlaying: false, currentAudio: null, nextAudio: null };
  state.currentSlide = 0;

  // Populate original text card
  const originalEl = document.getElementById('slideshow-original');
  if (originalEl) originalEl.textContent = state.originalText;

  // Render first slide
  renderSlide(0);

  // Reset controls
  document.getElementById('btn-play').disabled = false;
  document.getElementById('btn-pause').disabled = true;
  document.getElementById('btn-back-slideshow').style.display = 'none';

  // Init kokoro if not already done
  if (!tts) {
    await initKokoro();
  }
};

async function initKokoro() {
  const loader = document.getElementById('kokoro-loader');
  if (loader) loader.style.display = 'block';

  tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
    dtype: 'q8'
  });

  if (loader) loader.style.display = 'none';
}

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

async function generateAudio(index) {
  if (!tts || !state.sections || index >= state.sections.length) return null;
  const section = state.sections[index];
  const text = section.plain_text + ' ' + section.analogy;

  try {
    const audio = await tts.generate(text, { voice: 'af_heart' });
    const blob = audio.toBlob();
    const url = URL.createObjectURL(blob);
    const audioEl = new Audio(url);
    return audioEl;
  } catch (e) {
    console.error('TTS generation error:', e);
    return null;
  }
}

async function playSlide(index) {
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

  // Use pre-generated audio if available, otherwise generate now
  let audioEl = playbackState.nextAudio;
  if (!audioEl) {
    audioEl = await generateAudio(index);
  }
  playbackState.nextAudio = null;

  if (!audioEl) {
    // Skip to next if TTS failed
    state.currentSlide++;
    playSlide(state.currentSlide);
    return;
  }

  playbackState.currentAudio = audioEl;
  playbackState.isPlaying = true;

  document.getElementById('btn-play').disabled = true;
  document.getElementById('btn-pause').disabled = false;

  // Pre-generate next slide audio in background
  if (index + 1 < state.sections.length) {
    generateAudio(index + 1).then(a => { playbackState.nextAudio = a; });
  }

  audioEl.play();

  audioEl.onended = () => {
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
      if (playbackState.currentAudio) {
        playbackState.currentAudio.pause();
        playbackState.isPlaying = false;
        btnPlay.disabled = false;
        btnPause.disabled = true;
      }
    });
  }

  if (btnStop) {
    btnStop.addEventListener('click', () => {
      if (playbackState.currentAudio) {
        playbackState.currentAudio.pause();
        playbackState.currentAudio = null;
      }
      playbackState.isPlaying = false;
      showScreen('results');
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', () => {
      showScreen('results');
    });
  }
});
