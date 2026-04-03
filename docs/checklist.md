# Build Checklist

## Build Preferences

- **Build mode:** Autonomous
- **Comprehension checks:** N/A (autonomous mode)
- **Git:** Commit every 3 items with message: "Complete steps N–N: [titles]"
- **Verification:** Yes — checkpoints every 3 items. Agent pauses, summarises what was built, learner verifies in browser before continuing.
- **Check-in cadence:** N/A (autonomous mode)

---

## Checklist

- [x] **1. Project setup + backend skeleton**
  Spec ref: `spec.md > File Structure` and `spec.md > Runtime & Deployment`
  What to build: Create the full file structure (`main.py`, `requirements.txt`, `.env`, `.gitignore`, `render.yaml`, `static/index.html`, `static/css/styles.css`, `static/js/app.js`, `static/js/api.js`, `static/js/slideshow.js`, `static/js/tictactoe.js`). Implement `main.py` with FastAPI static file serving (`/static`) and a root route serving `static/index.html`. Add a placeholder `/explain` POST endpoint that returns a hardcoded SSE result. Add all dependencies to `requirements.txt`. Add `OPENAI_API_KEY` to `.env` and `.gitignore`. Add `render.yaml` with the correct start command.
  Acceptance: FastAPI serves the HTML file at `http://localhost:8000`. The `/explain` endpoint exists and returns a 200 response.
  Verify: Run `uvicorn main:app --reload` and open `http://localhost:8000` in the browser. Confirm the page loads (even if blank). Hit `http://localhost:8000/docs` and confirm the FastAPI auto-docs page appears with the `/explain` endpoint listed.

- [x] **2. HTML structure + CSS theming**
  Spec ref: `spec.md > Frontend > index.html — Screen Structure` and `spec.md > Frontend > styles.css — Theme System`
  What to build: Build out `index.html` with all six screen divs (`screen-welcome`, `screen-input`, `screen-loading`, `screen-results`, `screen-text`, `screen-slideshow`) and two popup divs (`popup-disclaimer`, `popup-finished`). Only `screen-welcome` is visible; all others have `display: none`. Add placeholder headings/text in each screen so they're identifiable. In `styles.css`, implement the full CSS variable system for dark and light themes, the `.glass-card` glassmorphism style, and the slide transition classes (`.slide`, `.slide.active`, `.slide.exit`). Set `data-theme="dark"` on `<body>` as default.
  Acceptance: All six screens exist in the DOM. The dark purple background renders correctly. Glass cards display with blur/border effect. Slide transition CSS classes are defined.
  Verify: Open `http://localhost:8000`. Confirm the dark theme background is visible. Temporarily set a second screen to `display: block` in DevTools and confirm it appears with the correct theme styling.

- [x] **3. Welcome screen + theme toggle**
  Spec ref: `spec.md > Frontend > app.js — State and Screen Management` and `prd.md > Welcome & Onboarding`
  What to build: Implement the welcome screen UI fully — app name, tagline, "Launch Concept Explainer" button, and light/dark theme toggle button. In `app.js`, implement the `state` object, `showScreen(id)`, `toggleTheme()` (flips `data-theme` on body, saves preference to `localStorage` key `studylight-theme`), and on-load logic that reads saved theme from localStorage. Wire the theme toggle button to `toggleTheme()`. Wire "Launch Concept Explainer" to show `popup-disclaimer`. Wire the disclaimer popup OK button to `showScreen('input')`.
  Acceptance: Welcome screen renders correctly in dark mode. Theme toggle switches between dark and light. Preference persists on page reload. "Launch Concept Explainer" opens the disclaimer popup. OK closes popup and shows input screen.
  Verify: Open the app, toggle the theme, reload the page — confirm the chosen theme is remembered. Click "Launch Concept Explainer" — confirm disclaimer popup appears. Click OK — confirm input screen appears.

  > **Checkpoint 1 — after item 3:** Pause here. Run the app and verify items 1–3 before continuing. Commit: `"Complete steps 1–3: project setup, HTML/CSS shell, welcome screen + theme toggle"`

- [x] **4. Input screen + validation + disclaimer popup**
  Spec ref: `spec.md > Frontend > app.js — State and Screen Management > Input validation` and `prd.md > Text Input`
  What to build: Build the full input screen UI — textarea, character counter, "Explain this" submit button, and a "Finished" button. Implement `validateInput(text)` in `app.js` returning `{ valid: bool, error: string }`. Wire validation: empty input → set textarea placeholder "paste your text here" for 3 seconds then clear; under 250 chars → show message below textarea "Please add more text — we need at least 250 characters to generate a good explanation"; 250+ chars → call `startExplainer(text)`. Implement the `popup-finished` popup with Continue (reset state + go to input) and Cancel (dismiss) buttons. Add a "Finished" button visible on the input screen.
  Acceptance: Empty submit shows placeholder flash. Short text shows the character count message. Valid text (250+) proceeds (to loading screen placeholder for now). Finished popup appears with correct warning text. Continue resets and returns to input screen.
  Verify: Try submitting empty — confirm placeholder flashes. Type 50 characters and submit — confirm the under-250 message appears. Type 300 characters and submit — confirm it attempts to proceed. Test the Finished popup Continue and Cancel buttons.

- [x] **5. Backend `/explain` endpoint + OpenAI integration**
  Spec ref: `spec.md > Backend > POST /explain — SSE Streaming Endpoint` and `spec.md > Backend > OpenAI Integration`
  What to build: Replace the placeholder `/explain` endpoint with the real implementation. Implement `generate_explanation(text)` as an async generator yielding SSE events in sequence: progress 20% → progress 40% → OpenAI call → progress 80% → progress 95% → result. Implement `call_openai(text)` using the GPT-4o-mini model in JSON mode with the exact system prompt and user prompt from the spec. Implement `sse_event(data)` helper. Add error handling: `openai.APIConnectionError` yields `type: error, kind: network`; all other exceptions yield `type: error, kind: application`. Validate that `result.sections` exists and is non-empty before yielding the result event — if missing, yield an application error instead.
  Acceptance: POST to `/explain` with a real text body returns a streaming SSE response. The result contains a `summary` string and a `sections` array with `heading`, `plain_text`, and `analogy` fields. Error cases return the correct error event type.
  Verify: Use `http://localhost:8000/docs` to POST a sample paragraph to `/explain`. Confirm the SSE stream appears in the response with progress events followed by a valid JSON result. Check the `sections` array has the correct fields.

- [x] **6. Loading screen + SSE wiring + progress bar**
  Spec ref: `spec.md > Frontend > api.js — SSE Connection` and `prd.md > Loading & Processing`
  What to build: Build the loading screen UI — progress bar (`<div class="progress-bar-fill">`), task label (`<p class="progress-task">`), and a container for the tic-tac-toe game (hidden by default). Implement `startExplainer(text)` in `api.js`: call `showScreen('loading')`, call `maybeShowTicTacToe(text)` (show game if `text.length > 2000`), POST to `/explain`, read the SSE stream line by line, update progress bar width and task label on progress events, store result in `state.summary` and `state.sections` on result event and call `showScreen('results')`, show appropriate error alert on error events. Implement error alerts: network error → "Please check your internet connection and try again."; application error → "Something went wrong. Please email [support placeholder] for assistance." Both return user to input screen after OK.
  Acceptance: Submitting 250+ characters transitions to loading screen. Progress bar animates through the four stages. On completion, app transitions to results screen with data in state. Error alerts appear correctly and return user to input screen.
  Verify: Paste 300 characters and submit. Watch the progress bar move through all four stages. Confirm the results screen appears at the end. Check `state.summary` and `state.sections` in the browser console.

  > **Checkpoint 2 — after item 6:** Pause here. Run the full flow from welcome → input → loading → results. Verify items 4–6 before continuing. Commit: `"Complete steps 4–6: input validation, OpenAI backend, loading screen + SSE"`

- [x] **7. Results screen + Text screen**
  Spec ref: `spec.md > Frontend > index.html — Screen Structure` and `prd.md > Results Screen` and `prd.md > Plain English Text Screen`
  What to build: Build the results screen — display `state.summary` in a glass card. Add navigation buttons: "Take me to the video" (`showScreen('slideshow')`), "Read it instead" (`showScreen('text')`), and "Finished" (show `popup-finished`). Build the text screen — render each section from `state.sections` as a glassmorphism card with the section `heading` as an h3, `plain_text` as a paragraph, and `analogy` as a `<blockquote>`. Add "Back" (`showScreen('results')`) and "Finished" buttons. Label the original text card "Original" and the AI output card "Simple English" per the spec.
  Acceptance: Results screen shows the AI summary. Navigation buttons route correctly. Text screen shows all sections as labelled glass cards. "Back" returns to results. "Finished" popup appears correctly from both screens.
  Verify: Complete a full explainer run. Confirm the summary appears on results screen. Click "Read it instead" — confirm all sections render with headings, plain text, and analogies in glass cards. Test all navigation buttons.

- [x] **8. Tic-tac-toe game**
  Spec ref: `spec.md > Frontend > tictactoe.js — Tic-Tac-Toe Game` and `prd.md > Loading & Processing`
  What to build: Implement `tictactoe.js` as a self-contained module. Render a 3×3 grid. Player is X, computer is O. Computer picks a random empty cell on each turn. Implement win/draw detection after every move with a result message. Add a "Play again" button that resets the board without affecting loading state. Implement `showTicTacToe()` and `hideTicTacToe()` functions. Wire `hideTicTacToe()` to be called when the SSE result event arrives.
  Acceptance: Game appears on loading screen when input text exceeds 2,000 characters. Player can click cells to place X. Computer responds with O in a random cell. Win, loss, and draw are detected and displayed. "Play again" resets the board. Game disappears when loading completes.
  Verify: Paste 2,100+ characters and submit. Confirm the tic-tac-toe grid appears during loading. Play a full game to completion. Click "Play again." Confirm the game disappears when the explainer result arrives.

- [x] **9. Slideshow + kokoro-js TTS**
  Spec ref: `spec.md > Frontend > slideshow.js — Kokoro-js TTS and Slide Playback` and `prd.md > Animated Slideshow Screen`
  What to build: Implement `slideshow.js` fully. On `showScreen('slideshow')`, call `initKokoro()` — show "Loading voice..." progress bar, initialise `KokoroTTS` from CDN with `dtype: 'q8'`, hide loader on completion. Implement `playSlideTTS(index)`: generate speech for `state.sections[index].plain_text + ' ' + state.sections[index].analogy`, play audio, on `audio.onended` fade out current slide (`.exit` class), increment `state.currentSlide`, render next slide (`.active` class), pre-generate next slide audio in background. On loop completion (past last section), show "Back" button. Implement playback controls: Play, Pause, Stop (returns to results screen). Render the "Original" glass card above the slideshow populated from `state.originalText`. Each slide shows only the section `heading` as `<h2>`.
  Acceptance: Clicking "Take me to the video" triggers kokoro-js init with a visible progress bar. After loading, Play starts audio narration with slide transitions. Slides advance automatically on audio end. The "Back" button appears after the final slide. Stop returns to results screen. The original text glass card is visible above the slide.
  Verify: Run a full explainer, click "Take me to the video." Confirm the "Loading voice..." bar appears. After init, click Play — confirm audio plays and slides advance. Let it run to completion and confirm the "Back" button appears. Test Pause and Stop.

  > **Checkpoint 3 — after item 9:** Pause here. Run the complete end-to-end flow: welcome → disclaimer → input → loading (with and without tic-tac-toe) → results → text screen → slideshow with audio. Verify everything before continuing. Commit: `"Complete steps 7–9: results screen, text screen, tic-tac-toe, slideshow + TTS"`

- [ ] **10. Devpost submission — GitHub repo, Render deployment, submission page**
  Spec ref: `spec.md > Runtime & Deployment` and `prd.md > What We're Building`
  What to build: Create a GitHub repository for StudyLight. Initialise git in the project folder, add a `.gitignore` (exclude `.env`, `__pycache__`, `.venv/`), commit all project files, add the GitHub remote, and push. Connect the GitHub repo to Render: create a new web service, set build command (`pip install -r requirements.txt`), set start command (`uvicorn main:app --host 0.0.0.0 --port $PORT`), add `OPENAI_API_KEY` as an environment variable in the Render dashboard. Confirm the live URL loads. Then create the Devpost submission: project name (StudyLight), tagline, project story (problem → solution → how it works → what you learned), built-with tags (FastAPI, Python, HTML, CSS, JavaScript, OpenAI, kokoro-js, Render), screenshots (welcome screen with theme toggle visible, input screen with text pasted, loading screen with progress bar, results screen with AI output, text screen with glass cards, slideshow mid-playback), link to GitHub repo, link to live Render URL.
  Acceptance: GitHub repo is public and contains all project files (no `.env`). Render live URL loads the app and a full explainer run works in production. Devpost submission page is complete with all required fields, screenshots showing buttons on each screen, and the live URL.
  Verify: Open the live Render URL in an incognito window and run a full end-to-end explainer. Confirm it works outside your local machine. Open your Devpost submission page and confirm the green "Submitted" badge appears. Read the project story — would someone who knows nothing about StudyLight understand what it does and why it matters?
