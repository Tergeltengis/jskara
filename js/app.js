import { instrument } from "./instrument.js";
import { LEVELS, tasks } from "./tasks.js";
import { createBlockEditor } from "./blocks.js";
import { LANGUAGES, compile, convert } from "./languages.js";
import { highlight } from "./highlight.js";
import { LOCALES, getLocale, localizeComments, localized, setLocale, t } from "./i18n.js";
import {
  ACTION_ICONS,
  ACTION_LABELS,
  CONDITION_ICONS,
  CONDITION_LABELS,
  ELSE_ICON,
  IF_ICON,
  LOOP_ICON,
  NO_ICON,
  YES_ICON,
} from "./icons.js";
import {
  DIRS,
  KaraError,
  cloneWorld,
  leafAt,
  moveKara,
  mushroomAt,
  ahead,
  paint,
  putLeaf,
  removeLeaf,
  setLeaf,
  clearLeaves,
  treeAt,
  treeOnSide,
  turnKara,
} from "./world.js";

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

const TREE = `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="55" rx="22" ry="4.5" fill="rgba(0,0,0,.18)"/><path d="M16 24 V46 q0 5 -7 8 h13 q4 -3 7 -3 h6 q3 0 7 3 h13 q-7 -3 -7 -8 V24 Z" fill="#8b5a2b"/><path d="M22 30 v16 M29 32 v17 M36 30 v18 M43 32 v14" stroke="#6b4220" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="24" rx="16" ry="6.5" fill="#e6bd82" stroke="#8b5a2b" stroke-width="2"/><ellipse cx="32" cy="24" rx="10.5" ry="4" fill="none" stroke="#b9824a" stroke-width="1.5"/><ellipse cx="32" cy="24" rx="5" ry="1.8" fill="none" stroke="#b9824a" stroke-width="1.5"/></svg>`;
const CLOVER = `<svg class="clover" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 34 q2 10 -3 18" fill="none" stroke="#3f8f2f" stroke-width="3" stroke-linecap="round"/><g fill="#6cc04a" stroke="#3f8f2f" stroke-width="1.5"><circle cx="32" cy="22" r="7.5"/><circle cx="23.5" cy="33" r="7.5"/><circle cx="40.5" cy="33" r="7.5"/></g><circle cx="32" cy="30" r="2.5" fill="#3f8f2f"/></svg>`;
const MUSHROOM = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="28" y="34" width="8" height="16" rx="3" fill="#f3e2c4"/><ellipse cx="32" cy="32" rx="18" ry="12" fill="#d13838"/><circle cx="24" cy="30" r="3" fill="#fff6ea"/><circle cx="34" cy="26" r="2.3" fill="#fff6ea"/><circle cx="40" cy="32" r="2" fill="#fff6ea"/></svg>`;
const LADYBUG = `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="14" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M24 18 C22 8 16 8 15 13 M40 18 C42 8 48 8 49 13" fill="none" stroke="#1b1b1b" stroke-width="2" stroke-linecap="round"/><ellipse cx="32" cy="40" rx="18" ry="15" fill="#e23b3b"/><path d="M32 26 v26" stroke="#1b1b1b" stroke-width="2"/><circle cx="24" cy="36" r="3" fill="#1b1b1b"/><circle cx="40" cy="38" r="2.3" fill="#1b1b1b"/><circle cx="27" cy="46" r="2.2" fill="#1b1b1b"/><circle cx="38" cy="47" r="2.5" fill="#1b1b1b"/><ellipse cx="32" cy="22" rx="10" ry="8" fill="#1b1b1b"/><circle cx="28" cy="21" r="1.6" fill="#fff"/><circle cx="36" cy="21" r="1.6" fill="#fff"/></svg>`;
const ERASER = `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-35 32 32)"><rect x="12" y="22" width="40" height="20" rx="4" fill="#f2a7b8"/><rect x="12" y="22" width="15" height="20" rx="4" fill="#5b7fc7"/></g><path d="M14 54 h36" stroke="#5e584e" stroke-width="3" stroke-linecap="round"/></svg>`;
const MARK = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="40" rx="18" ry="16" fill="#e23b3b"/><path d="M32 26 v26" stroke="#1b1b1b" stroke-width="2"/><circle cx="25" cy="38" r="3" fill="#1b1b1b"/><circle cx="40" cy="42" r="2.4" fill="#1b1b1b"/><ellipse cx="32" cy="22" rx="10" ry="8" fill="#1b1b1b"/><circle cx="28" cy="21" r="1.6" fill="#fff"/><circle cx="36" cy="21" r="1.6" fill="#fff"/></svg>`;

class StopError extends Error {}

const app = document.querySelector("#app");
const solved = new Set(loadSolved());

function loadSolved() {
  try {
    return JSON.parse(localStorage.getItem("jskara-solved") || "[]");
  } catch {
    return [];
  }
}
let task = tasks.find((item) => item.id === localStorage.getItem("jskara-task")) ?? tasks[0];
localStorage.removeItem("jskara-task");
document.documentElement.lang = getLocale();
let preset = task.create();
let startWorld = cloneWorld(preset);
let world = cloneWorld(startWorld);
let tool = "tree";
const SPEEDS = [650, 420, 260, 120, 25];
const STARTER_ICON = `<svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3 H7 a2 2 0 0 0 -2 2 v14 a2 2 0 0 0 2 2 h10 a2 2 0 0 0 2 -2 V8 Z M14 3 v5 h5 M9 13 h6 M9 17 h4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const CLEAR_ICON = `<svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7 h16 M10 11 v6 M14 11 v6 M6 7 l1 12 a2 2 0 0 0 2 2 h6 a2 2 0 0 0 2 -2 l1 -12 M9 7 V4.5 a1 1 0 0 1 1 -1 h4 a1 1 0 0 1 1 1 V7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

let running = false;
let runToken = 0;
let abort = false;
let timer = 0;
let settle = null;

app.innerHTML = `
  <main class="app">
    <header class="top">
      <div class="brand">
        ${MARK}
        <div>
          <h1>JavaScriptKara</h1>
          <p class="tagline">${t("tagline")}</p>
        </div>
      </div>
      <div class="locale" role="group" aria-label="${t("language")}">
        ${Object.entries(LOCALES).map(([id, label]) => `<button type="button" data-locale="${id}" lang="${id}" aria-pressed="${id === getLocale()}">${label}</button>`).join("")}
      </div>
    </header>
    <div class="layout">
      <section class="stage">
        <div class="stage-head">
          <div class="challenge-picker" id="challenge-picker">
            <span class="challenge-caption"><span>${t("challenges")}</span><span id="solved-count"></span></span>
            <h2 class="world-title">
              <button class="challenge-button" id="challenge" type="button" aria-haspopup="listbox" aria-expanded="false">
                <span class="level-tag" id="level-tag"></span>
                <span class="challenge-name" id="world-title"></span>
                <svg class="lang-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9 L12 15 L18 9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </h2>
            <ul class="challenge-menu" id="challenge-menu" role="listbox" aria-label="${t("challenges")}" hidden></ul>
          </div>
          <div class="challenge-steps">
            <button class="step-btn" id="prev-task" type="button" aria-label="${t("prevChallenge")}" title="${t("prevChallenge")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <button class="step-btn" id="next-task" type="button" aria-label="${t("nextChallenge")}" title="${t("nextChallenge")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </div>
        </div>
        <p class="prompt" id="prompt"></p>
        <div class="scenarios" id="scenarios" hidden></div>
        <div class="board-wrap">
          <div class="board" id="board">
            <div class="cells" id="cells"></div>
            <div class="sprites" id="sprites"></div>
          </div>
        </div>
        <p class="facing" id="facing"></p>
        <div class="tools" id="tools">
          <button class="tool" type="button" data-tool="tree" aria-pressed="true">${TREE}<span>${t("tool.tree")}</span></button>
          <button class="tool" type="button" data-tool="leaf">${CLOVER}<span>${t("tool.leaf")}</span></button>
          <button class="tool" type="button" data-tool="mushroom">${MUSHROOM}<span>${t("tool.mushroom")}</span></button>
          <button class="tool" type="button" data-tool="kara">${LADYBUG}<span>${t("tool.kara")}</span></button>
          <button class="tool" type="button" data-tool="erase">${ERASER}<span>${t("tool.erase")}</span></button>
        </div>
      </section>
      <section class="editor-card">
        <div class="editor-label">
          <div class="mode" role="group" aria-label="${t("editorMode")}">
            <button type="button" data-mode="code" aria-pressed="true">${t("mode.code")}</button>
            <button type="button" data-mode="blocks" aria-pressed="false">${t("mode.blocks")}</button>
          </div>
          <div class="lang-picker" id="lang-picker">
            <button class="lang-button" id="lang" type="button" aria-haspopup="listbox" aria-expanded="false"></button>
            <ul class="lang-menu" id="lang-menu" role="listbox" aria-label="${t("langPicker")}" hidden>
              ${Object.entries(LANGUAGES)
                .map(
                  ([id, item]) => `<li role="option" data-lang="${id}" tabindex="-1" aria-selected="false">
                    <span class="lang-badge ${id}">${item.badge}</span>
                    <span class="lang-text"><strong>${item.label}</strong><small>${item.about}</small></span>
                    <svg class="lang-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </li>`,
                )
                .join("")}
            </ul>
          </div>
          <button class="text-btn" id="show-solution" type="button">${t("showSolution")}</button>
        </div>
        <div class="editor" id="code-editor">
          <pre class="gutter" id="gutter" aria-hidden="true">1</pre>
          <div class="code-wrap">
            <pre class="highlight" id="highlight" aria-hidden="true"></pre>
            <textarea id="code" spellcheck="false" wrap="off" autocapitalize="off" autocomplete="off"></textarea>
          </div>
        </div>
        <div id="blocks-mode" hidden>
          <div class="blocks" id="blocks"></div>
          <details class="preview">
            <summary id="preview-label"></summary>
            <pre id="preview"></pre>
            <button class="text-btn" id="to-code" type="button">${t("openInCode")}</button>
          </details>
        </div>
        <div class="actions">
          <button class="action run" id="run" type="button" title="${t("runHint")}"><svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5 v13 a1 1 0 0 0 1.5 .86 l10.4 -6.5 a1 1 0 0 0 0 -1.72 L9.5 4.64 A1 1 0 0 0 8 5.5 Z" fill="currentColor"/></svg><span>${t("run")}</span></button>
          <button class="action secondary" id="stop" type="button" disabled><svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg><span>${t("stop")}</span></button>
        </div>
        <div class="util-actions">
          <button class="action secondary" id="reset" type="button"><svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 a8 8 0 1 0 2.35 -5.65 M4 4 v4.5 h4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${t("reset")}</span></button>
          <button class="action secondary starter" id="starter" type="button"><span class="starter-ico" id="starter-ico"></span><span id="starter-label"></span></button>
        </div>
        <div class="controls">
          <div class="speed">
            <label class="speed-label" for="speed">${t("speed")} <output id="speed-name" for="speed"></output></label>
            <div class="speed-track">
              <svg class="speed-ico" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="13" rx="6.5" ry="4.5" fill="currentColor"/><circle cx="19.5" cy="12" r="2.3" fill="currentColor"/><path d="M6.5 17 v2 M15.5 17 v2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>
              <span class="speed-rail">
                ${SPEEDS.map((_, i) => `<span class="speed-stop" style="--at: ${i / (SPEEDS.length - 1)}"></span>`).join("")}
                <input id="speed" type="range" min="0" max="${SPEEDS.length - 1}" step="1" />
              </span>
              <svg class="speed-ico" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="15" rx="6" ry="4.5" fill="currentColor"/><circle cx="17.5" cy="11" r="3" fill="currentColor"/><path d="M16.5 8.5 C15.5 5 16 3 17 3 S18.6 5 18.2 8.3 M19 8.8 C19.5 5.5 20.6 4.2 21.4 4.6 S21.6 7.2 20.3 9.6" fill="currentColor"/><circle cx="4.8" cy="14" r="1.6" fill="currentColor"/></svg>
            </div>
          </div>
        </div>
        <div class="status-row">
          <p class="status" id="status">${t("status.ready")}</p>
          <button class="action next" id="next" type="button" hidden><span>${t("next")}</span><svg class="btn-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 h14 M13 6 l6 6 -6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        </div>
        <pre class="log" id="log"></pre>
        <details class="help">
          <summary>${t("commands")}</summary>
          <ul class="legend" id="legend" hidden></ul>
          <ul id="code-help">
            <li><code>kara.move()</code> ${t("help.move")}</li>
            <li><code>kara.turnLeft()</code> ${t("help.and")} <code>kara.turnRight()</code></li>
            <li><code>kara.putLeaf()</code> ${t("help.and")} <code>kara.removeLeaf()</code></li>
            <li><code>kara.treeFront()</code> <code>kara.treeLeft()</code> <code>kara.treeRight()</code></li>
            <li><code>kara.mushroomFront()</code> ${t("help.and")} <code>kara.onLeaf()</code></li>
            <li><code id="log-help">log("hello")</code> ${t("help.log")}</li>
            <li><code>world.setLeaf(x, y, true)</code> ${t("help.world")}</li>
          </ul>
        </details>
      </section>
    </div>
    <footer class="credit">
      <p>${t("credit")}</p>
      <ul>
        <li><a href="https://swisseduc.ch/informatik/karatojava/javascriptkara/" target="_blank" rel="noopener">${t("link.javascript")}</a></li>
        <li><a href="https://www.swisseduc.ch/informatik/karatojava/javakara/" target="_blank" rel="noopener">${t("link.java")}</a></li>
        <li><a href="https://swisseduc.ch/informatik/karatojava/download.html" target="_blank" rel="noopener">${t("link.downloads")}</a></li>
      </ul>
    </footer>
  </main>
`;

const challengePickerEl = document.querySelector("#challenge-picker");
const challengeEl = document.querySelector("#challenge");
const challengeMenuEl = document.querySelector("#challenge-menu");
const promptEl = document.querySelector("#prompt");
const scenariosEl = document.querySelector("#scenarios");
const board = document.querySelector("#board");
const cellsEl = document.querySelector("#cells");
const spritesEl = document.querySelector("#sprites");
const facingEl = document.querySelector("#facing");
const toolsEl = document.querySelector("#tools");
const codeEl = document.querySelector("#code");
const gutterEl = document.querySelector("#gutter");
const highlightEl = document.querySelector("#highlight");
const statusEl = document.querySelector("#status");
const logEl = document.querySelector("#log");
const runBtn = document.querySelector("#run");
const stopBtn = document.querySelector("#stop");
const solutionBtn = document.querySelector("#show-solution");
const starterBtn = document.querySelector("#starter");
const nextBtn = document.querySelector("#next");
const speedEl = document.querySelector("#speed");

function stepDelay() {
  return SPEEDS[Number(speedEl.value)] ?? SPEEDS[2];
}

function renderSpeed() {
  const value = Number(speedEl.value);
  speedEl.parentElement.style.setProperty("--fill", `calc(10px + (100% - 20px) * ${value / (SPEEDS.length - 1)})`);
  document.querySelectorAll(".speed-stop").forEach((stop, i) => stop.classList.toggle("on", i <= value));
  document.querySelector("#speed-name").textContent = t(`speed.${value}`);
  speedEl.setAttribute("aria-valuetext", t(`speed.${value}`));
}

speedEl.value = String(Math.min(SPEEDS.length - 1, Number(localStorage.getItem("jskara-speed") ?? 2)));
renderSpeed();
speedEl.addEventListener("input", () => {
  localStorage.setItem("jskara-speed", speedEl.value);
  renderSpeed();
});

function nextTask() {
  return tasks[tasks.indexOf(task) + 1] || null;
}
const codeEditorEl = document.querySelector("#code-editor");
const blocksModeEl = document.querySelector("#blocks-mode");
const previewEl = document.querySelector("#preview");
const langEl = document.querySelector("#lang");
let mode = localStorage.getItem("jskara-mode") === "blocks" ? "blocks" : "code";
let lang = LANGUAGES[localStorage.getItem("jskara-lang")] ? localStorage.getItem("jskara-lang") : "javascript";
let activeBlock = null;
const langPickerEl = document.querySelector("#lang-picker");
const langMenuEl = document.querySelector("#lang-menu");
const langOptions = [...langMenuEl.querySelectorAll("[role=option]")];

function renderLangButton() {
  const item = LANGUAGES[lang];
  langEl.innerHTML = `<span class="lang-badge ${lang}">${item.badge}</span><span class="lang-name">${item.label}</span><svg class="lang-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9 L12 15 L18 9" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  langEl.setAttribute("aria-label", t("langPickerCurrent", { lang: item.label }));
  for (const option of langOptions) {
    option.setAttribute("aria-selected", String(option.dataset.lang === lang));
  }
}

function openLangMenu() {
  closeChallengeMenu();
  langMenuEl.hidden = false;
  langEl.setAttribute("aria-expanded", "true");
  (langOptions.find((option) => option.dataset.lang === lang) || langOptions[0]).focus();
}

function closeLangMenu(focusButton = false) {
  if (langMenuEl.hidden) return;
  langMenuEl.hidden = true;
  langEl.setAttribute("aria-expanded", "false");
  if (focusButton) langEl.focus();
}

function chooseLang(option) {
  closeLangMenu(true);
  if (option.dataset.lang !== lang) setLang(option.dataset.lang);
}

langEl.addEventListener("click", () => {
  if (langMenuEl.hidden) openLangMenu();
  else closeLangMenu();
});

langEl.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  openLangMenu();
});

langMenuEl.addEventListener("click", (event) => {
  const option = event.target.closest("[role=option]");
  if (option) chooseLang(option);
});

langMenuEl.addEventListener("keydown", (event) => {
  const index = langOptions.indexOf(document.activeElement);
  const focusAt = (i) => langOptions[(i + langOptions.length) % langOptions.length].focus();
  if (event.key === "ArrowDown") focusAt(index + 1);
  else if (event.key === "ArrowUp") focusAt(index - 1);
  else if (event.key === "Home") focusAt(0);
  else if (event.key === "End") focusAt(langOptions.length - 1);
  else if (event.key === "Enter" || event.key === " ") {
    if (index >= 0) chooseLang(langOptions[index]);
  } else if (event.key === "Escape") closeLangMenu(true);
  else if (event.key === "Tab") closeLangMenu();
  else return;
  event.preventDefault();
});

document.addEventListener("click", (event) => {
  if (!langPickerEl.contains(event.target)) closeLangMenu();
});

renderLangButton();

const blocks = createBlockEditor(document.querySelector("#blocks"), {
  onChange(program) {
    localStorage.setItem(blocksKey(task.id), JSON.stringify(program));
    updatePreview();
  },
});

function updatePreview() {
  document.querySelector("#preview-label").textContent = t("seeAs", { lang: LANGUAGES[lang].label });
  previewEl.innerHTML = blocks.empty ? t("noBlocks") : highlight(convert(blocks.code(), lang), lang);
}

function blocksKey(id) {
  return `jskara-blocks-${id}`;
}

function loadBlocks(item) {
  try {
    return JSON.parse(localStorage.getItem(blocksKey(item.id)) || "[]");
  } catch {
    return [];
  }
}

document.querySelector("#legend").innerHTML = [
  ...Object.keys(ACTION_ICONS).map((key) => [ACTION_ICONS[key], ACTION_LABELS[key]]),
  [LOOP_ICON, t("legend.repeat")],
  [IF_ICON, t("legend.if")],
  [ELSE_ICON, t("legend.else")],
  [YES_ICON, t("legend.yes")],
  [NO_ICON, t("legend.no")],
  ...Object.keys(CONDITION_ICONS).map((key) => [CONDITION_ICONS[key], CONDITION_LABELS[key]]),
]
  .map(([svg, label]) => `<li>${svg}<span>${label}</span></li>`)
  .join("");

function applyMode() {
  codeEditorEl.hidden = mode !== "code";
  blocksModeEl.hidden = mode !== "blocks";
  document.querySelector("#legend").hidden = mode !== "blocks";
  document.querySelector("#code-help").hidden = mode === "blocks";
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  promptEl.textContent = (mode === "blocks" && localized(task, "blocksPrompt")) || localized(task, "prompt");
  solutionBtn.hidden = mode === "blocks" ? !task.blocks : !task.solution;
  document.querySelector("#starter-label").textContent = mode === "blocks" ? t("clearBlocks") : t("starter");
  document.querySelector("#starter-ico").innerHTML = mode === "blocks" ? CLEAR_ICON : STARTER_ICON;
  langPickerEl.hidden = mode !== "code";
  if (mode !== "code") closeLangMenu();
  document.querySelector("#log-help").textContent = LANGUAGES[lang].log;
  codeEl.setAttribute("aria-label", t("programAria", { lang: LANGUAGES[lang].label }));
  updatePreview();
}

function setLang(next) {
  if (running) stop();
  lang = next;
  localStorage.setItem("jskara-lang", lang);
  renderLangButton();
  codeEl.value = loadCode(task);
  updateGutter();
  applyMode();
  setStatus(t("status.nowWriting", { lang: LANGUAGES[lang].label }));
}

function setMode(next) {
  if (running) stop();
  mode = next;
  localStorage.setItem("jskara-mode", mode);
  applyMode();
}

function setStatus(message, kind = "") {
  statusEl.textContent = message;
  statusEl.className = `status${kind ? ` ${kind}` : ""}`;
}

function codeKey(id) {
  return `jskara-code-${lang}-${id}`;
}

function loadCode(item) {
  return localStorage.getItem(codeKey(item.id)) ?? convert(localizeComments(item.starter), lang);
}

function updateGutter() {
  const count = codeEl.value.split("\n").length;
  gutterEl.textContent = Array.from({ length: count }, (_, i) => String(i + 1)).join("\n");
  highlightEl.innerHTML = `${highlight(codeEl.value, lang)}\n`;
  syncScroll();
}

function syncScroll() {
  gutterEl.scrollTop = codeEl.scrollTop;
  highlightEl.scrollTop = codeEl.scrollTop;
  highlightEl.scrollLeft = codeEl.scrollLeft;
}

function renderTasks() {
  let html = "";
  let group = "";
  for (const item of tasks) {
    if (item.level !== group) {
      group = item.level;
      html += `<li class="group ${group}" role="presentation">${t(`level.${group}`)}</li>`;
    }
    html += `<li role="option" tabindex="-1" data-id="${item.id}" aria-selected="${item.id === task.id}" class="${solved.has(item.id) ? "done" : ""}">
      <span class="kicker">${item.kicker}</span>
      <span class="challenge-option-title">${localized(item, "title")}</span>
      <svg class="lang-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </li>`;
  }
  challengeMenuEl.innerHTML = html;
  const total = tasks.filter((item) => item.check).length;
  const done = tasks.filter((item) => item.check && solved.has(item.id)).length;
  document.querySelector("#solved-count").textContent = t("solvedCount", { n: done, total });
  challengeEl.setAttribute("aria-label", t("challengeCurrent", { title: document.querySelector("#world-title").textContent }));
  const index = tasks.indexOf(task);
  document.querySelector("#prev-task").disabled = index === 0;
  document.querySelector("#next-task").disabled = index === tasks.length - 1;
}

const challengeOptions = () => [...challengeMenuEl.querySelectorAll("[role=option]")];

function openChallengeMenu() {
  closeLangMenu();
  challengeMenuEl.hidden = false;
  challengeEl.setAttribute("aria-expanded", "true");
  const current = challengeMenuEl.querySelector('[aria-selected="true"]') || challengeOptions()[0];
  current.focus({ preventScroll: true });
  current.scrollIntoView({ block: "nearest" });
}

function closeChallengeMenu(focusButton = false) {
  if (challengeMenuEl.hidden) return;
  challengeMenuEl.hidden = true;
  challengeEl.setAttribute("aria-expanded", "false");
  if (focusButton) challengeEl.focus();
}

function chooseChallenge(option) {
  closeChallengeMenu(true);
  if (option.dataset.id !== task.id) selectTask(option.dataset.id);
}

challengeEl.addEventListener("click", () => {
  if (challengeMenuEl.hidden) openChallengeMenu();
  else closeChallengeMenu();
});

challengeEl.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  openChallengeMenu();
});

challengeMenuEl.addEventListener("click", (event) => {
  const option = event.target.closest("[role=option]");
  if (option) chooseChallenge(option);
});

challengeMenuEl.addEventListener("keydown", (event) => {
  const options = challengeOptions();
  const index = options.indexOf(document.activeElement);
  const focusAt = (i) => options[Math.max(0, Math.min(options.length - 1, i))].focus();
  if (event.key === "ArrowDown") focusAt(index + 1);
  else if (event.key === "ArrowUp") focusAt(index - 1);
  else if (event.key === "Home") focusAt(0);
  else if (event.key === "End") focusAt(options.length - 1);
  else if (event.key === "Enter" || event.key === " ") {
    if (index >= 0) chooseChallenge(options[index]);
  } else if (event.key === "Escape") closeChallengeMenu(true);
  else if (event.key === "Tab") closeChallengeMenu();
  else return;
  event.preventDefault();
});

document.addEventListener("click", (event) => {
  if (!challengePickerEl.contains(event.target)) closeChallengeMenu();
});

document.querySelector("#prev-task").addEventListener("click", () => {
  const index = tasks.indexOf(task);
  if (index > 0) selectTask(tasks[index - 1].id);
});

document.querySelector("#next-task").addEventListener("click", () => {
  const index = tasks.indexOf(task);
  if (index < tasks.length - 1) selectTask(tasks[index + 1].id);
});

scenariosEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-scenario]");
  if (!button || running) return;
  task.scenario = Number(button.dataset.scenario);
  preset = task.create();
  startWorld = cloneWorld(preset);
  world = cloneWorld(startWorld);
  spritesEl.innerHTML = "";
  logEl.textContent = "";
  nextBtn.hidden = true;
  setStatus(t("status.ready"));
  renderScenarios();
  renderWorld(true);
});

function renderCells() {
  const fragment = document.createDocumentFragment();
  for (let y = 0; y < world.rows; y += 1) {
    for (let x = 0; x < world.cols; x += 1) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = `cell${(x + y) % 2 ? " alt" : ""}`;
      cell.dataset.x = String(x);
      cell.dataset.y = String(y);
      cell.setAttribute("aria-label", t("cell", { x, y }));
      if (treeAt(world, x, y)) cell.insertAdjacentHTML("beforeend", TREE);
      if (leafAt(world, x, y)) cell.insertAdjacentHTML("beforeend", CLOVER);
      if (task.tools) cell.addEventListener("click", () => onCell(x, y));
      fragment.appendChild(cell);
    }
  }
  cellsEl.replaceChildren(fragment);
}

function renderSprites(instant) {
  board.style.setProperty("--cols", String(world.cols));
  board.style.setProperty("--rows", String(world.rows));
  board.style.setProperty("--step", `${Math.max(90, stepDelay() * 0.85)}ms`);
  board.classList.toggle("instant", instant);
  board.classList.toggle("editable", Boolean(task.tools) && !running);

  let kara = spritesEl.querySelector(".kara");
  if (!kara) {
    kara = document.createElement("div");
    kara.className = "sprite kara";
    kara.innerHTML = LADYBUG;
    spritesEl.appendChild(kara);
  }
  const { x, y, dir } = world.kara;
  kara.style.transform = `translate(${x * 100}%, ${y * 100}%) rotate(${dir * 90}deg)`;

  const seen = new Set();
  for (const item of world.mushrooms) {
    seen.add(item.id);
    let el = spritesEl.querySelector(`[data-id="${item.id}"]`);
    if (!el) {
      el = document.createElement("div");
      el.className = "sprite mushroom";
      el.dataset.id = String(item.id);
      el.innerHTML = MUSHROOM;
      spritesEl.appendChild(el);
    }
    el.style.transform = `translate(${item.x * 100}%, ${item.y * 100}%)`;
  }
  for (const el of spritesEl.querySelectorAll(".mushroom")) {
    if (!seen.has(Number(el.dataset.id))) el.remove();
  }
  facingEl.textContent = t("facing", { dir: t(`dir.${DIRS[world.kara.dir].name}`) });
  if (instant) requestAnimationFrame(() => board.classList.remove("instant"));
}

function renderWorld(instant = false) {
  renderCells();
  renderSprites(instant);
}

function updateButtons() {
  runBtn.disabled = running;
  stopBtn.disabled = !running;
  blocks.setLocked(running);
  for (const button of scenariosEl.querySelectorAll("button")) button.disabled = running;
}

function scenarioLabel(scenario) {
  return getLocale() === "mn" ? scenario.nameMn : scenario.name;
}

function renderScenarios() {
  const list = task.scenarios || [];
  if (list.length < 2) {
    scenariosEl.hidden = true;
    scenariosEl.replaceChildren();
    return;
  }
  const current = task.scenario ?? 0;
  scenariosEl.hidden = false;
  scenariosEl.innerHTML = list
    .map(
      (scenario, index) =>
        `<button type="button" class="scenario${index === current ? " on" : ""}" data-scenario="${index}">${scenarioLabel(scenario)}</button>`,
    )
    .join("");
}

function syncLeaf(x, y) {
  const cell = cellsEl.querySelector(`[data-x="${x}"][data-y="${y}"]`);
  if (!cell) return;
  const clover = cell.querySelector(".clover");
  if (leafAt(world, x, y)) {
    if (!clover) cell.insertAdjacentHTML("beforeend", CLOVER);
  } else if (clover) clover.remove();
}

function sloppy(src) {
  const declared = new Set(["kara", "world", "tools", "log"]);
  for (const match of src.matchAll(/\b(?:var|let|const)\s+([^;=]+)/g)) {
    for (const name of match[1].split(",")) {
      const id = name.trim().match(/^([A-Za-z_$][\w$]*)/);
      if (id) declared.add(id[1]);
    }
  }
  for (const match of src.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)/g)) declared.add(match[1]);
  const assigned = new Set();
  for (const match of src.matchAll(/(?:^|[^.\w$])([A-Za-z_$][\w$]*)\s*(?:\[\s*[^\]]*\s*\])?\s*=/g)) {
    assigned.add(match[1]);
  }
  const need = [...assigned].filter((name) => !declared.has(name));
  return need.length ? `var ${need.join(", ")};\n${src}` : src;
}

function selectTask(id) {
  if (running) stop();
  task = tasks.find((item) => item.id === id);
  preset = task.create();
  startWorld = cloneWorld(preset);
  world = cloneWorld(startWorld);
  spritesEl.innerHTML = "";
  document.querySelector("#level-tag").textContent = t(`level.${task.level}`);
  document.querySelector("#level-tag").className = `level-tag ${task.level}`;
  document.querySelector("#world-title").textContent =
    task.level === "free" ? localized(task, "title") : t("world", { n: task.kicker, title: localized(task, "title") });
  nextBtn.hidden = true;
  toolsEl.hidden = !task.tools;
  renderScenarios();
  codeEl.value = loadCode(task);
  blocks.setProgram(loadBlocks(task));
  applyMode();
  logEl.textContent = "";
  setStatus(t("status.ready"));
  updateGutter();
  renderTasks();
  renderWorld(true);
  updateButtons();
}

function onCell(x, y) {
  if (!task.tools || running) return;
  try {
    paint(world, tool, x, y);
    startWorld = cloneWorld(world);
    setStatus(t("status.updated"));
    renderWorld(tool !== "kara");
  } catch (error) {
    setStatus(error.message, "bad");
  }
}

function shake() {
  const kara = spritesEl.querySelector(".kara");
  if (!kara) return;
  kara.classList.remove("bonk");
  void kara.offsetWidth;
  kara.classList.add("bonk");
}

function flash(x, y) {
  const cell = cellsEl.querySelector(`[data-x="${x}"][data-y="${y}"]`);
  if (!cell) return;
  cell.classList.add("flash");
  setTimeout(() => cell.classList.remove("flash"), 450);
}

function wait(ms, token) {
  return new Promise((resolve, reject) => {
    settle = { resolve, reject };
    requestAnimationFrame(() => {
      timer = setTimeout(() => {
        if (abort || token !== runToken) reject(new StopError());
        else resolve();
      }, ms);
    });
  });
}

function stop() {
  abort = true;
  runToken += 1;
  clearTimeout(timer);
  settle?.reject(new StopError());
  settle = null;
  running = false;
  blocks.highlight(null);
  setStatus(t("status.stopped"));
  updateButtons();
}

async function run() {
  if (running) return;
  if (mode === "blocks" && blocks.empty) {
    setStatus(t("status.addBlocks"), "bad");
    return;
  }
  activeBlock = null;
  nextBtn.hidden = true;
  blocks.highlight(null);
  let compiled;
  try {
    const source = sloppy(mode === "blocks" ? blocks.code(true) : compile(lang, codeEl.value));
    new AsyncFunction("kara", "log", "world", "tools", source);
    compiled = new AsyncFunction("kara", "log", "world", "tools", instrument(source));
  } catch (error) {
    setStatus(t("status.syntax", { message: error.message }), "bad");
    return;
  }

  running = true;
  abort = false;
  const token = ++runToken;
  world = cloneWorld(startWorld);
  spritesEl.innerHTML = "";
  logEl.textContent = "";
  setStatus(t("status.running"));
  updateButtons();
  renderWorld(true);
  await new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
  if (token !== runToken) return;
  let steps = 0;
  let beats = 0;

  const act = (fn) => {
    if (abort || token !== runToken) throw new StopError();
    fn();
    steps += 1;
    renderSprites(false);
    setStatus(t("status.step", { n: steps }));
    return wait(stepDelay(), token);
  };

  const wrapCell = (x, y) => ({
    x: ((x % world.cols) + world.cols) % world.cols,
    y: ((y % world.rows) + world.rows) % world.rows,
  });

  const kara = {
    move() { return act(() => moveKara(world)); },
    turnLeft() { return act(() => turnKara(world, -1)); },
    turnRight() { return act(() => turnKara(world, 1)); },
    putLeaf() {
      return act(() => {
        putLeaf(world);
        syncLeaf(world.kara.x, world.kara.y);
      });
    },
    removeLeaf() {
      return act(() => {
        removeLeaf(world);
        syncLeaf(world.kara.x, world.kara.y);
      });
    },
    treeFront() { return treeOnSide(world, 0); },
    treeLeft() { return treeOnSide(world, -1); },
    treeRight() { return treeOnSide(world, 1); },
    mushroomFront() {
      const cell = ahead(world);
      const wrapped = wrapCell(cell.x, cell.y);
      return Boolean(mushroomAt(world, wrapped.x, wrapped.y));
    },
    onLeaf() { return leafAt(world, world.kara.x, world.kara.y); },
    _at(id) {
      activeBlock = id;
      blocks.highlight(id);
    },
    _beat() {
      if (abort || token !== runToken) throw new StopError();
      beats += 1;
      if (!task.endless && beats > 6000000) throw new KaraError(t("err.loop"));
      if (beats % 500 !== 0) return undefined;
      return new Promise((resolve) => setTimeout(resolve, 0));
    },
  };

  const field = {
    getSizeX: () => world.cols,
    getSizeY: () => world.rows,
    isLeaf: (x, y) => leafAt(world, x, y),
    isTree: (x, y) => treeAt(world, x, y),
    setLeaf(x, y, put) {
      setLeaf(world, x, y, Boolean(put));
      syncLeaf(x, y);
    },
    clearAll() {
      clearLeaves(world);
      for (const clover of cellsEl.querySelectorAll(".clover")) clover.remove();
    },
  };

  let stateChecks = 0;
  const tools = {
    async checkState() {
      if (abort || token !== runToken) throw new StopError();
      if (world.cols * world.rows > 1500) {
        stateChecks += 1;
        if (stateChecks % 40 !== 0) return;
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (abort || token !== runToken) throw new StopError();
        return;
      }
      return wait(Math.min(stepDelay(), 80), token);
    },
    showMessage(...parts) {
      write(...parts);
    },
    random: (n) => Math.floor(Math.random() * (Number(n) + 1)),
  };

  const write = (...parts) => {
    logEl.textContent += `${parts.join(" ")}\n`;
  };

  try {
    await compiled(kara, write, field, tools);
    if (token !== runToken) return;
    blocks.highlight(null);
    renderWorld(false);
    if (task.check && !task.check(world)) setStatus(localized(task, "fail"), "bad");
    else if (task.check) {
      solved.add(task.id);
      localStorage.setItem("jskara-solved", JSON.stringify([...solved]));
      setStatus(localized(task, "success"), "good");
      renderTasks();
      nextBtn.hidden = !nextTask();
    } else setStatus(localized(task, "success"));
  } catch (error) {
    if (token !== runToken || error instanceof StopError) return;
    renderWorld(false);
    if (error instanceof KaraError) flash(error.x, error.y);
    if (mode === "blocks") blocks.highlight(activeBlock, "failed");
    shake();
    setStatus(error.message || t("status.problem"), "bad");
  } finally {
    if (token === runToken) {
      running = false;
      updateButtons();
    }
  }
}

codeEl.addEventListener("input", () => {
  localStorage.setItem(codeKey(task.id), codeEl.value);
  updateGutter();
});

codeEl.addEventListener("scroll", syncScroll);
new ResizeObserver(syncScroll).observe(codeEl);

codeEl.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    event.preventDefault();
    run();
  }
  const unit = LANGUAGES[lang].indent;
  const start = codeEl.selectionStart;
  const end = codeEl.selectionEnd;
  let insert = "";
  if (event.key === "Tab") insert = unit;
  else if (event.key === "Enter" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
    const line = codeEl.value.slice(codeEl.value.lastIndexOf("\n", start - 1) + 1, start);
    const indent = line.match(/^[ \t]*/)[0];
    insert = `\n${indent}${/[:{]\s*$/.test(line) ? unit : ""}`;
  } else return;
  event.preventDefault();
  codeEl.value = `${codeEl.value.slice(0, start)}${insert}${codeEl.value.slice(end)}`;
  codeEl.selectionStart = codeEl.selectionEnd = start + insert.length;
  codeEl.dispatchEvent(new Event("input"));
});

runBtn.addEventListener("click", run);
nextBtn.addEventListener("click", () => {
  const next = nextTask();
  if (next) selectTask(next.id);
});
stopBtn.addEventListener("click", stop);
document.querySelector("#reset").addEventListener("click", () => {
  if (running) stop();
  startWorld = cloneWorld(preset);
  world = cloneWorld(startWorld);
  spritesEl.innerHTML = "";
  logEl.textContent = "";
  setStatus(t("status.reset"));
  renderWorld(true);
});
starterBtn.addEventListener("click", () => {
  if (mode === "blocks") {
    blocks.setProgram([]);
    localStorage.removeItem(blocksKey(task.id));
    applyMode();
    return;
  }
  codeEl.value = convert(localizeComments(task.starter), lang);
  localStorage.removeItem(codeKey(task.id));
  updateGutter();
});
solutionBtn.addEventListener("click", () => {
  if (mode === "blocks") {
    blocks.setProgram(task.blocks);
    localStorage.setItem(blocksKey(task.id), JSON.stringify(task.blocks));
    applyMode();
    return;
  }
  const js = localizeComments(task.solution);
  try {
    codeEl.value = convert(js, lang);
  } catch {
    if (lang !== "javascript") setLang("javascript");
    codeEl.value = js;
  }
  codeEl.dispatchEvent(new Event("input"));
});
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => setMode(button.dataset.mode));
}
document.querySelector("#to-code").addEventListener("click", () => {
  codeEl.value = convert(blocks.code(), lang);
  codeEl.dispatchEvent(new Event("input"));
  setMode("code");
});

for (const button of toolsEl.querySelectorAll(".tool")) {
  button.addEventListener("click", () => {
    tool = button.dataset.tool;
    for (const other of toolsEl.querySelectorAll(".tool")) {
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    }
  });
}

for (const button of document.querySelectorAll("[data-locale]")) {
  button.addEventListener("click", () => {
    if (button.dataset.locale === getLocale()) return;
    setLocale(button.dataset.locale);
    localStorage.setItem("jskara-task", task.id);
    location.reload();
  });
}

selectTask(task.id);
