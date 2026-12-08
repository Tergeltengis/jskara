import { instrument } from "./instrument.js";
import { t } from "./i18n.js";
import {
  KaraError,
  ahead,
  cloneWorld,
  clearLeaves,
  leafAt,
  moveKara,
  mushroomAt,
  putLeaf,
  removeLeaf,
  setLeaf,
  treeAt,
  treeOnSide,
  turnKara,
} from "./world.js";

const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const ENDLESS_ACTIONS = 240; // enough to see an endless route repeat
const MAX_ACTIONS = 20000;
const TIME_BUDGET_MS = 2500;

class Done extends Error {}

/**
 * Runs the solution instantly on a copy of the world.
 * Returns the final world state, Kara's route (cells in visiting order),
 * how many Kara commands ran, and an error message if the program failed.
 */
export async function recordSolution(source, startWorld, { endless = false } = {}) {
  const world = cloneWorld(startWorld);
  const path = [{ x: world.kara.x, y: world.kara.y }];
  const started = performance.now();
  let actions = 0;
  let beats = 0;
  let error = null;

  const act = (fn) => {
    fn();
    actions += 1;
    const last = path[path.length - 1];
    if (last.x !== world.kara.x || last.y !== world.kara.y) path.push({ x: world.kara.x, y: world.kara.y });
    if (actions >= (endless ? ENDLESS_ACTIONS : MAX_ACTIONS)) throw new Done();
  };

  const kara = {
    move() { act(() => moveKara(world)); },
    turnLeft() { act(() => turnKara(world, -1)); },
    turnRight() { act(() => turnKara(world, 1)); },
    putLeaf() { act(() => putLeaf(world)); },
    removeLeaf() { act(() => removeLeaf(world)); },
    treeFront: () => treeOnSide(world, 0),
    treeLeft: () => treeOnSide(world, -1),
    treeRight: () => treeOnSide(world, 1),
    mushroomFront() {
      const cell = ahead(world);
      const x = ((cell.x % world.cols) + world.cols) % world.cols;
      const y = ((cell.y % world.rows) + world.rows) % world.rows;
      return Boolean(mushroomAt(world, x, y));
    },
    onLeaf: () => leafAt(world, world.kara.x, world.kara.y),
    _at() {},
    _beat() {
      beats += 1;
      if (beats % 2000 === 0 && performance.now() - started > TIME_BUDGET_MS) throw new Done();
    },
  };
  const field = {
    getSizeX: () => world.cols,
    getSizeY: () => world.rows,
    isLeaf: (x, y) => leafAt(world, x, y),
    isTree: (x, y) => treeAt(world, x, y),
    setLeaf: (x, y, put) => setLeaf(world, x, y, Boolean(put)),
    clearAll: () => clearLeaves(world),
  };
  const tools = {
    // An endless program that only redraws clovers (Game of Life) stops after one round.
    checkState() {
      if (endless && actions === 0) throw new Done();
    },
    showMessage() {},
    random: (n) => Math.floor(Math.random() * (Number(n) + 1)),
  };

  try {
    await new AsyncFunction("kara", "log", "world", "tools", instrument(source))(kara, () => {}, field, tools);
  } catch (caught) {
    if (!(caught instanceof Done)) error = caught instanceof KaraError ? caught.message : String(caught.message || caught);
  }
  return { world, path, actions, error };
}

// Kara's route as SVG polylines in cell units, split where she wraps around an edge.
function routeSvg(path, cols, rows) {
  if (path.length < 2) return "";
  const runs = [[path[0]]];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1) runs.push([]);
    runs[runs.length - 1].push(b);
  }
  const lines = runs
    .filter((run) => run.length > 1)
    .map((run) => `<polyline points="${run.map((p) => `${p.x + 0.5},${p.y + 0.5}`).join(" ")}"/>`)
    .join("");
  const s = path[0];
  return `<svg class="tut-route" viewBox="0 0 ${cols} ${rows}" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">${lines}</g>
    <circle cx="${s.x + 0.5}" cy="${s.y + 0.5}" r="0.16"/>
  </svg>`;
}

const CLOSE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`;
const ARROW_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 h14 M13 6 l6 6 -6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * Builds the "How to solve" dialog once and returns open(options).
 * It shows the world before and after the sample solution, plus the squares
 * Kara walks over. The solution code is only run, never shown.
 * sprites: { tree, clover, mushroom, ladybug } SVG strings.
 */
export function createTutorial({ sprites, prepare = (src) => src }) {
  const dialog = document.createElement("dialog");
  dialog.className = "tutorial";
  dialog.setAttribute("aria-labelledby", "tut-title");
  dialog.innerHTML = `
    <div class="tut-head">
      <div>
        <p class="tut-kicker">${t("tutorial.kicker")}</p>
        <h2 id="tut-title"></h2>
      </div>
      <button class="step-btn" type="button" data-tut="close" aria-label="${t("tutorial.close")}" title="${t("tutorial.close")}">${CLOSE_ICON}</button>
    </div>
    <div class="tut-compare">
      <figure class="tut-panel">
        <figcaption>${t("tutorial.before")}</figcaption>
        <div class="tut-board" data-board="before"></div>
      </figure>
      <span class="tut-arrow">${ARROW_ICON}</span>
      <figure class="tut-panel">
        <figcaption>${t("tutorial.after")}</figcaption>
        <div class="tut-board" data-board="after"></div>
      </figure>
    </div>
    <p class="tut-note"></p>`;
  document.body.appendChild(dialog);

  const $ = (sel) => dialog.querySelector(sel);

  // view = the part of the world to draw: { x, y, cols, rows } in cells.
  function renderBoard(el, world, state, view, path = null) {
    const { x: x0, y: y0, cols, rows } = view;
    const dense = Math.max(cols, rows) > 30;
    el.classList.toggle("dense", dense);
    el.style.setProperty("--cols", String(cols));
    el.style.setProperty("--rows", String(rows));
    el.style.aspectRatio = `${cols} / ${rows}`;
    el.style.width = `min(100%, ${((38 * cols) / rows).toFixed(2)}vh)`;
    const cells = document.createElement("div");
    cells.className = "cells";
    for (let y = y0; y < y0 + rows; y += 1) {
      for (let x = x0; x < x0 + cols; x += 1) {
        const cell = document.createElement("div");
        const tree = treeAt(world, x, y);
        const leaf = state.leaves.has(`${x},${y}`);
        cell.className = `cell${(x + y) % 2 ? " alt" : ""}${dense && tree ? " tree" : ""}${dense && leaf ? " leaf" : ""}`;
        if (!dense && tree) cell.insertAdjacentHTML("beforeend", sprites.tree);
        if (!dense && leaf) cell.insertAdjacentHTML("beforeend", sprites.clover);
        cells.appendChild(cell);
      }
    }
    const layer = document.createElement("div");
    layer.className = "sprites";
    const place = (cls, svg, x, y, dir = 0) => {
      if (x < x0 || y < y0 || x >= x0 + cols || y >= y0 + rows) return;
      const sprite = document.createElement("div");
      sprite.className = `sprite ${cls}`;
      sprite.innerHTML = svg;
      sprite.style.transform = `translate(${(x - x0) * 100}%, ${(y - y0) * 100}%) rotate(${dir * 90}deg)`;
      layer.appendChild(sprite);
    };
    for (const item of state.mushrooms) place("mushroom", sprites.mushroom, item.x, item.y);
    place("kara", sprites.ladybug, state.kara.x, state.kara.y, state.kara.dir);
    el.replaceChildren(cells, layer);
    if (path) el.insertAdjacentHTML("beforeend", routeSvg(path.map((p) => ({ x: p.x - x0, y: p.y - y0 })), cols, rows));
  }

  // Smallest box (plus a 1-cell margin) holding everything that matters in both boards.
  function focusView(world, states, path) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const add = (x, y) => {
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    };
    const addKey = (key) => {
      const [x, y] = key.split(",").map(Number);
      add(x, y);
    };
    world.trees.forEach(addKey);
    for (const state of states) {
      add(state.kara.x, state.kara.y);
      state.leaves.forEach(addKey);
      for (const item of state.mushrooms) add(item.x, item.y);
    }
    for (const p of path) add(p.x, p.y);
    const x = Math.max(0, minX - 1);
    const y = Math.max(0, minY - 1);
    return {
      x,
      y,
      cols: Math.min(world.cols - 1, maxX + 1) - x + 1,
      rows: Math.min(world.rows - 1, maxY + 1) - y + 1,
    };
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-tut=close]")) dialog.close();
  });

  /**
   * @param {{ title: string, code: string, world: object, endless?: boolean,
   *   expect?: { leaves: string[], kara?: { x: number, y: number } } | null }} options
   * expect is the world's official target; when given, the Goal board shows it exactly.
   */
  return async function open({ title, code, world: startWorld, endless = false, expect = null }) {
    $("#tut-title").textContent = title;
    const start = cloneWorld(startWorld);
    const { world: end, path, actions, error } = await recordSolution(prepare(code.replace(/\r/g, "")), start, { endless });
    const goal = {
      kara: { ...end.kara, ...(expect?.kara || {}) },
      leaves: expect ? new Set(expect.leaves) : end.leaves,
      mushrooms: end.mushrooms,
    };
    const view = focusView(start, [start, goal], path);
    renderBoard($("[data-board=before]"), start, start, view);
    renderBoard($("[data-board=after]"), start, goal, view, path);
    const still = actions === 0;
    let note = "tutorial.note";
    if (endless) note = still ? "tutorial.noteEndlessStill" : "tutorial.noteEndless";
    else if (still) note = "tutorial.noteStill";
    $(".tut-note").textContent = error || t(note);
    if (!dialog.open) dialog.showModal();
  };
}
