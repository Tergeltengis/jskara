import { t } from "./i18n.js";

const svg = (body) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const line = (d) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;

const kara = (x, y) => `<path d="M${x} ${y - 4} L${x + 3.6} ${y + 3} L${x - 3.6} ${y + 3} Z" fill="#1c1914"/>`;
const tree = (x, y) =>
  `<path d="M${x - 3.6} ${y - 2} V${y + 3.5} q0 1.2 -1.4 2 h10 q-1.4 -0.8 -1.4 -2 V${y - 2} Z" fill="#8b5a2b"/><ellipse cx="${x}" cy="${y - 2}" rx="3.6" ry="1.5" fill="#e6bd82" stroke="#8b5a2b" stroke-width="0.8"/>`;
const mushroom = (x, y) =>
  `<rect x="${x - 1.5}" y="${y - 0.5}" width="3" height="4.5" rx="1" fill="#e9d6b4"/><path d="M${x - 5} ${y} a5 4.5 0 0 1 10 0 z" fill="#d13838"/>`;
const clover = (x, y, r, opacity = 1, color = "currentColor") =>
  `<g fill="${color}" opacity="${opacity}"><circle cx="${x}" cy="${y - r}" r="${r}"/><circle cx="${x - r}" cy="${y + r * 0.7}" r="${r}"/><circle cx="${x + r}" cy="${y + r * 0.7}" r="${r}"/></g>`;

export const ACTION_ICONS = {
  move: svg(line("M12 20 V5 M6 11 L12 5 L18 11")),
  turnLeft: svg(line("M17 20 V13 a5 5 0 0 0 -5 -5 H6 M10 4 L6 8 L10 12")),
  turnRight: svg(line("M7 20 V13 a5 5 0 0 1 5 -5 H18 M14 4 L18 8 L14 12")),
  putLeaf: svg(`${clover(9.5, 10, 3.2)}${line("M18.5 14.5 v7 M15 18 h7")}`),
  removeLeaf: svg(`${clover(9.5, 10, 3.2)}${line("M15 18 h7")}`),
};

export const ACTION_LABELS = Object.fromEntries(Object.keys(ACTION_ICONS).map((key) => [key, t(`action.${key}`)]));

export const CONDITION_ICONS = {
  treeFront: svg(`${tree(12, 6.5)}${kara(12, 18)}`),
  treeLeft: svg(`${tree(5.5, 12)}${kara(16, 13)}`),
  treeRight: svg(`${tree(18.5, 12)}${kara(8, 13)}`),
  mushroomFront: svg(`${mushroom(12, 8)}${kara(12, 18)}`),
  onLeaf: svg(`${clover(12, 11, 4, 1, "#6cc04a")}${kara(12, 13)}`),
};

export const CONDITION_LABELS = Object.fromEntries(Object.keys(CONDITION_ICONS).map((key) => [key, t(`cond.${key}`)]));

export const LOOP_ICON = svg(line("M19 12 a7 7 0 1 1 -2.05 -4.95 M19 4 V8 H15"));
export const IF_ICON = svg(line("M12 21 V13 L6 5 M12 13 L18 5 M6 5 h4 M6 5 v4 M18 5 h-4 M18 5 v4"));
export const ELSE_ICON = svg(line("M6 4 V11 a5 5 0 0 0 5 5 H19 M15 12 L19 16 L15 20"));
export const YES_ICON = svg(line("M5 12.5 L10 17 L19 7"));
export const NO_ICON = svg(line("M6 6 L18 18 M18 6 L6 18"));
