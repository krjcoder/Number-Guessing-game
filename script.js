"use strict";

const DIFFICULTIES = [
  { name: "Easy",   max: 50,  attempts: 10, mult: 1 },
  { name: "Medium", max: 100, attempts: 7,  mult: 2 },
  { name: "Hard",   max: 500, attempts: 10, mult: 3 },
];
const STORAGE_KEY = "guessing-game-stats";

const $ = (id) => document.getElementById(id);
const el = {
  levels: $("levels"), setup: $("setup"), game: $("game"), range: $("rangeText"),
  dots: $("dots"), input: $("guessInput"), btn: $("guessBtn"), feedback: $("feedback"),
  history: $("history"), newBtn: $("newBtn"), stats: $("statsTable"), reset: $("resetBtn"),
};

let state = null; // current round
let stats = loadStats();

// Stats (localStorage) 
function emptyStats() {
  return DIFFICULTIES.map(() => ({ played: 0, won: 0, bestAttempts: 0, bestScore: 0 }));
}
function loadStats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved) && saved.length === DIFFICULTIES.length) return saved;
  } catch (e) { /* storage unavailable or corrupted */ }
  return emptyStats();
}
function saveStats() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (e) { /* ignore */ }
}
function renderStats() {
  let html = "<tr><th>Level</th><th>Played</th><th>Win %</th><th>Best tries</th><th>Top score</th></tr>";
  DIFFICULTIES.forEach((d, i) => {
    const s = stats[i];
    const rate = s.played ? Math.round((s.won / s.played) * 100) + "%" : "–";
    html += `<tr><td>${d.name}</td><td>${s.played}</td><td>${rate}</td>` +
            `<td>${s.bestAttempts || "–"}</td><td>${s.bestScore || "–"}</td></tr>`;
  });
  el.stats.innerHTML = html;
}

// Game 
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
// Graded feedback: 4 levels in each direction, based on how far the guess is.
function feedbackFor(guess, secret, max) {
  const high = guess > secret;
  const ratio = Math.abs(guess - secret) / max;
  const dir = high ? "high" : "low";
  if (ratio <= 0.05) return { cls: "hot",  text: `Almost there! Just a little ${dir} 🔥` };
  if (ratio <= 0.15) return { cls: "warm", text: `Near, but still ${dir} 🌤️` };
  if (ratio <= 0.35) return { cls: "mid",  text: `${high ? "High" : "Low"} 📉`.replace("📉", high ? "📈" : "📉") };
  return { cls: "cold", text: `Way too ${dir} ❄️` };
}
function setFeedback(text, cls = "") {
  el.feedback.textContent = text;
  el.feedback.className = "feedback " + cls;
}
function renderRound() {
  const { low, high, guesses, diff } = state;
  el.range.textContent = `Number is between ${low} and ${high}`;
  el.dots.innerHTML = "";
  for (let i = 0; i < diff.attempts; i++) {
    const dot = document.createElement("span");
    dot.className = "dot" + (i < guesses.length ? " used" : "");
    el.dots.appendChild(dot);
  }
}
function startRound(index) {
  const diff = DIFFICULTIES[index];
  state = { index, diff, secret: randomInt(1, diff.max), low: 1, high: diff.max, guesses: [], over: false };
  el.setup.hidden = true;
  el.game.hidden = false;
  el.newBtn.hidden = true;
  el.history.innerHTML = "";
  el.input.value = "";
  el.input.min = 1; el.input.max = diff.max;
  setFeedback(`Guess a number from 1 to ${diff.max}. You have ${diff.attempts} attempts.`);
  setControls(true);
  renderRound();
  el.input.focus();
}
function setControls(enabled) {
  el.input.disabled = !enabled;
  el.btn.disabled = !enabled;
}
function endRound(won) {
  const { diff, index, guesses, secret } = state;
  const s = stats[index];
  state.over = true;
  s.played++;
  if (won) {
    const score = (diff.attempts - guesses.length + 1) * 100 * diff.mult;
    s.won++;
    if (!s.bestAttempts || guesses.length < s.bestAttempts) s.bestAttempts = guesses.length;
    if (score > s.bestScore) s.bestScore = score;
    setFeedback(`🎉 Correct! ${guesses.length} attempts. Score: ${score}`, "win");
  } else {
    setFeedback(`Out of attempts! The number was ${secret}.`, "lose");
  }
  saveStats();
  renderStats();
  setControls(false);
  el.newBtn.hidden = false;
}
function handleGuess() {
  if (!state || state.over) return;
  const raw = el.input.value.trim();
  const guess = Number(raw);
  const { diff, secret, guesses } = state;

  if (raw === "" || !Number.isInteger(guess) || guess < 1 || guess > diff.max) {
    setFeedback(`Enter a whole number between 1 and ${diff.max}.`, "lose");
    el.input.classList.remove("shake");
    void el.input.offsetWidth; // restart animation
    el.input.classList.add("shake");
    return;
  }
  if (guesses.includes(guess)) {
    setFeedback(`You already tried ${guess}! (no attempt used)`, "warm");
    el.input.select();
    return;
  }

  guesses.push(guess);
  el.input.value = "";

  if (guess === secret) {
    renderRound();
    return endRound(true);
  }

  if (guess < secret) state.low = Math.max(state.low, guess + 1);
  else state.high = Math.min(state.high, guess - 1);

  const t = feedbackFor(guess, secret, diff.max);
  setFeedback(t.text, t.cls);

  const chip = document.createElement("span");
  chip.className = "chip " + t.cls;
  chip.textContent = `${guess} ${guess < secret ? "↑" : "↓"}`;
  el.history.appendChild(chip);

  renderRound();
  if (guesses.length >= diff.attempts) endRound(false);
  else el.input.focus();
}

// Events 
DIFFICULTIES.forEach((d, i) => {
  const b = document.createElement("button");
  b.innerHTML = `${d.name}<small>1–${d.max} · ${d.attempts} attempts · ×${d.mult} score</small>`;
  b.addEventListener("click", () => startRound(i));
  el.levels.appendChild(b);
});
el.btn.addEventListener("click", handleGuess);
el.input.addEventListener("keydown", (e) => { if (e.key === "Enter") handleGuess(); });
el.newBtn.addEventListener("click", () => { el.game.hidden = true; el.setup.hidden = false; });
el.reset.addEventListener("click", () => {
  if (confirm("Reset all saved stats?")) { stats = emptyStats(); saveStats(); renderStats(); }
});

renderStats();
