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
import { t } from "./i18n.js";

const ACTIONS = ["move", "turnLeft", "turnRight", "putLeaf", "removeLeaf"];
const CONDITIONS = ["treeFront", "treeLeft", "treeRight", "mushroomFront", "onLeaf"];
const CONTROLS = ["repeat", "while", "if", "ifelse"];
const CONTROL_LABELS = Object.fromEntries(CONTROLS.map((type) => [type, t(`control.${type}`)]));
const LOOP_VARS = ["i", "j", "k", "m", "n"];

let nextId = 1;

function makeNode(type) {
  const id = nextId;
  nextId += 1;
  if (type === "repeat") return { id, type, count: 3, body: [] };
  if (type === "while") return { id, type, not: true, cond: "treeFront", body: [] };
  if (type === "if") return { id, type, not: false, cond: "onLeaf", body: [] };
  if (type === "ifelse") return { id, type, not: false, cond: "treeFront", body: [], elseBody: [] };
  return { id, type };
}

function isAction(type) {
  return ACTIONS.includes(type);
}

function isLoop(type) {
  return type === "repeat" || type === "while";
}

function normalize(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && (isAction(item.type) || CONTROLS.includes(item.type)))
    .map((item) => {
      const node = makeNode(item.type);
      if ("count" in node) node.count = clampCount(item.count ?? node.count);
      if ("not" in node && typeof item.not === "boolean") node.not = item.not;
      if ("cond" in node && CONDITIONS.includes(item.cond)) node.cond = item.cond;
      if (node.body) node.body = normalize(item.body);
      if (node.elseBody) node.elseBody = normalize(item.elseBody);
      return node;
    });
}

function strip(list) {
  return list.map(({ id, ...rest }) => ({
    ...rest,
    ...(rest.body ? { body: strip(rest.body) } : {}),
    ...(rest.elseBody ? { elseBody: strip(rest.elseBody) } : {}),
  }));
}

function clampCount(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, n));
}

function find(list, id) {
  for (let index = 0; index < list.length; index += 1) {
    const node = list[index];
    if (node.id === id) return { parent: list, index, node };
    for (const child of [node.body, node.elseBody]) {
      if (!child) continue;
      const hit = find(child, id);
      if (hit) return hit;
    }
  }
  return null;
}

function owns(node, list) {
  for (const child of [node.body, node.elseBody]) {
    if (!child) continue;
    if (child === list) return true;
    if (child.some((item) => owns(item, list))) return true;
  }
  return false;
}

function condition(node) {
  return `${node.not ? "!" : ""}kara.${node.cond}()`;
}

export function toCode(program, trace = false) {
  const lines = [];
  const walk = (list, depth, loops) => {
    const pad = "  ".repeat(depth);
    for (const node of list) {
      if (trace) lines.push(`${pad}kara._at(${node.id});`);
      if (isAction(node.type)) {
        lines.push(`${pad}kara.${node.type}();`);
        continue;
      }
      if (node.type === "repeat") {
        const v = LOOP_VARS[loops] || `i${loops}`;
        lines.push(`${pad}for (let ${v} = 0; ${v} < ${node.count}; ${v}++) {`);
        walk(node.body, depth + 1, loops + 1);
      } else if (node.type === "while") {
        lines.push(`${pad}while (${condition(node)}) {`);
        walk(node.body, depth + 1, loops);
      } else {
        lines.push(`${pad}if (${condition(node)}) {`);
        walk(node.body, depth + 1, loops);
        if (node.type === "ifelse") {
          lines.push(`${pad}} else {`);
          walk(node.elseBody, depth + 1, loops);
        }
      }
      lines.push(`${pad}}`);
    }
  };
  walk(program, 0, 0);
  return lines.length ? `${lines.join("\n")}\n` : "";
}

function icon(markup, label) {
  const el = document.createElement("span");
  el.className = "icon";
  el.innerHTML = markup;
  if (label) el.title = label;
  return el;
}

function deleteButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "x";
  button.dataset.act = "delete";
  button.title = t("blocks.delete");
  button.setAttribute("aria-label", t("blocks.deleteAria"));
  button.textContent = "×";
  return button;
}

function grip() {
  const el = document.createElement("span");
  el.className = "grip";
  el.setAttribute("aria-hidden", "true");
  el.textContent = "⠿";
  return el;
}

function setNotButton(button, not) {
  button.innerHTML = not ? NO_ICON : YES_ICON;
  button.title = not ? t("blocks.condFalse") : t("blocks.condTrue");
  button.setAttribute("aria-pressed", String(not));
  button.setAttribute("aria-label", not ? t("blocks.condFalseAria") : t("blocks.condTrueAria"));
}

function setCondButton(button, cond) {
  button.innerHTML = CONDITION_ICONS[cond];
  button.title = t("blocks.condChange", { label: CONDITION_LABELS[cond] });
  button.setAttribute("aria-label", t("blocks.condAria", { label: CONDITION_LABELS[cond] }));
}

function conditionControls(node) {
  const not = document.createElement("button");
  not.type = "button";
  not.className = "not";
  not.dataset.act = "not";
  setNotButton(not, node.not);

  const cond = document.createElement("button");
  cond.type = "button";
  cond.className = "cond";
  cond.dataset.act = "cond";
  cond.setAttribute("aria-haspopup", "menu");
  setCondButton(cond, node.cond);
  return [not, cond];
}

function chipFor(type) {
  const chip = document.createElement("div");
  chip.draggable = true;
  chip.dataset.new = type;
  chip.setAttribute("role", "button");
  chip.tabIndex = 0;
  if (isAction(type)) {
    chip.className = "chip action";
    chip.innerHTML = ACTION_ICONS[type];
    chip.title = ACTION_LABELS[type];
  } else {
    const sample = makeNode(type);
    chip.className = `chip ${isLoop(type) ? "loop" : "branch"}`;
    chip.title = CONTROL_LABELS[type];
    chip.innerHTML = isLoop(type) ? LOOP_ICON : IF_ICON;
    if (type === "repeat") chip.insertAdjacentHTML("beforeend", `<span class="count">${sample.count}</span>`);
    else {
      chip.insertAdjacentHTML(
        "beforeend",
        `<span class="mini">${sample.not ? NO_ICON : YES_ICON}${CONDITION_ICONS[sample.cond]}</span>`,
      );
    }
    if (type === "ifelse") chip.insertAdjacentHTML("beforeend", ELSE_ICON);
  }
  chip.setAttribute("aria-label", chip.title);
  return chip;
}

export function createBlockEditor(root, { onChange }) {
  let program = [];
  let dragging = null;
  let target = null;
  let lists = new WeakMap();
  let menuFor = null;

  root.innerHTML = `
    <div class="palette">
      <span class="palette-label">${t("blocks.kara")}</span>
      <div class="palette-row" data-group="actions"></div>
      <span class="palette-label">${t("blocks.control")}</span>
      <div class="palette-row" data-group="controls"></div>
      <span class="palette-hint">${t("blocks.hint")}</span>
    </div>
    <div class="program"></div>
    <div class="cond-menu" role="menu" hidden></div>
  `;
  const palette = root.querySelector(".palette");
  const programEl = root.querySelector(".program");
  const menu = root.querySelector(".cond-menu");

  for (const type of ACTIONS) palette.querySelector('[data-group="actions"]').appendChild(chipFor(type));
  for (const type of CONTROLS) palette.querySelector('[data-group="controls"]').appendChild(chipFor(type));
  for (const name of CONDITIONS) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.pick = name;
    button.setAttribute("role", "menuitemradio");
    button.innerHTML = `${CONDITION_ICONS[name]}<span>${CONDITION_LABELS[name]}</span>`;
    menu.appendChild(button);
  }

  function changed() {
    onChange(strip(program));
  }

  function renderList(list, className) {
    const el = document.createElement("div");
    el.className = `block-list ${className}`;
    el.dataset.empty = t(className === "root" ? "blocks.emptyRoot" : "blocks.emptyInner");
    lists.set(el, list);
    for (const node of list) el.appendChild(renderNode(node));
    return el;
  }

  function renderNode(node) {
    const el = document.createElement("div");
    el.dataset.id = String(node.id);
    el.draggable = true;

    if (isAction(node.type)) {
      el.className = "block action";
      el.title = ACTION_LABELS[node.type];
      el.setAttribute("aria-label", ACTION_LABELS[node.type]);
      el.append(grip(), icon(ACTION_ICONS[node.type]), deleteButton());
      return el;
    }

    el.className = `block control ${isLoop(node.type) ? "loop" : "branch"}`;
    const head = document.createElement("div");
    head.className = "block-head";
    head.title = CONTROL_LABELS[node.type];
    head.append(grip(), icon(isLoop(node.type) ? LOOP_ICON : IF_ICON));

    if (node.type === "repeat") {
      const input = document.createElement("input");
      input.type = "number";
      input.min = "1";
      input.max = "99";
      input.value = String(node.count);
      input.dataset.act = "count";
      input.title = t("blocks.howMany");
      input.setAttribute("aria-label", t("blocks.howMany"));
      head.appendChild(input);
    } else {
      head.append(...conditionControls(node));
    }
    head.appendChild(deleteButton());
    el.append(head, renderList(node.body, "inner"));

    if (node.type === "ifelse") {
      const mid = document.createElement("div");
      mid.className = "block-mid";
      mid.title = t("blocks.otherwise");
      mid.appendChild(icon(ELSE_ICON));
      el.append(mid, renderList(node.elseBody, "inner"));
    }
    const foot = document.createElement("div");
    foot.className = "block-foot";
    el.appendChild(foot);
    return el;
  }

  function render() {
    closeMenu();
    lists = new WeakMap();
    programEl.replaceChildren(renderList(program, "root"));
  }

  function nodeOf(el) {
    const block = el.closest(".block");
    return block ? find(program, Number(block.dataset.id)) : null;
  }

  function openMenu(button, hit) {
    menuFor = { id: hit.node.id, button };
    for (const item of menu.children) {
      item.setAttribute("aria-checked", String(item.dataset.pick === hit.node.cond));
    }
    menu.hidden = false;
    const rect = button.getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const left = Math.min(rect.left - box.left, box.width - menu.offsetWidth);
    menu.style.left = `${Math.max(0, left)}px`;
    menu.style.top = `${rect.bottom - box.top + 4}px`;
    menu.querySelector('[aria-checked="true"]')?.focus();
  }

  function closeMenu() {
    if (menu.hidden) return;
    menu.hidden = true;
    const button = menuFor?.button;
    menuFor = null;
    if (button?.isConnected && root.contains(document.activeElement)) button.focus();
  }

  function clearMarks() {
    for (const el of root.querySelectorAll(".drop-before, .drop-end")) {
      el.classList.remove("drop-before", "drop-end");
    }
    palette.classList.remove("trash");
  }

  function dropIndex(listEl, y) {
    const children = [...listEl.children].filter((child) => child.classList.contains("block"));
    for (let i = 0; i < children.length; i += 1) {
      const rect = children[i].getBoundingClientRect();
      if (y < rect.top + rect.height / 2) return { index: i, before: children[i] };
    }
    return { index: children.length, before: null };
  }

  function canDropInto(list) {
    if (dragging.kind !== "move") return true;
    const hit = find(program, dragging.id);
    return Boolean(hit) && !owns(hit.node, list);
  }

  root.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("input")) return;
    for (const el of root.querySelectorAll(".block")) el.draggable = false;
  });

  const restoreDrag = () => {
    for (const el of root.querySelectorAll(".block")) el.draggable = true;
  };
  root.addEventListener("pointerup", restoreDrag);
  root.addEventListener("focusout", restoreDrag);

  root.addEventListener("dragstart", (event) => {
    closeMenu();
    const chip = event.target.closest?.("[data-new]");
    const block = event.target.closest?.(".block");
    if (chip) dragging = { kind: "new", type: chip.dataset.new };
    else if (block) {
      dragging = { kind: "move", id: Number(block.dataset.id) };
      requestAnimationFrame(() => block.classList.add("dragging"));
    } else return;
    event.dataTransfer.effectAllowed = "copyMove";
    event.dataTransfer.setData("text/plain", chip ? chip.title : "block");
  });

  root.addEventListener("dragover", (event) => {
    if (!dragging) return;
    clearMarks();
    target = null;
    const listEl = event.target.closest(".block-list");
    if (listEl && canDropInto(lists.get(listEl))) {
      event.preventDefault();
      const { index, before } = dropIndex(listEl, event.clientY);
      if (before) before.classList.add("drop-before");
      else listEl.classList.add("drop-end");
      target = { list: lists.get(listEl), index };
      event.dataTransfer.dropEffect = dragging.kind === "new" ? "copy" : "move";
      return;
    }
    if (dragging.kind === "move" && event.target.closest(".palette")) {
      event.preventDefault();
      palette.classList.add("trash");
      target = { trash: true };
      event.dataTransfer.dropEffect = "move";
    }
  });

  root.addEventListener("dragleave", (event) => {
    if (!root.contains(event.relatedTarget)) clearMarks();
  });

  root.addEventListener("drop", (event) => {
    event.preventDefault();
    if (!dragging || !target) return;
    if (target.trash) {
      const hit = find(program, dragging.id);
      if (hit) hit.parent.splice(hit.index, 1);
    } else {
      let { index } = target;
      let node;
      if (dragging.kind === "new") node = makeNode(dragging.type);
      else {
        const hit = find(program, dragging.id);
        if (!hit || owns(hit.node, target.list)) return;
        node = hit.node;
        hit.parent.splice(hit.index, 1);
        if (hit.parent === target.list && hit.index < index) index -= 1;
      }
      target.list.splice(index, 0, node);
    }
    render();
    changed();
  });

  root.addEventListener("dragend", () => {
    dragging = null;
    target = null;
    clearMarks();
    for (const el of root.querySelectorAll(".dragging")) el.classList.remove("dragging");
  });

  const addFromChip = (chip) => {
    program.push(makeNode(chip.dataset.new));
    render();
    changed();
  };

  root.addEventListener("click", (event) => {
    const pick = event.target.closest("[data-pick]");
    if (pick && menuFor) {
      const hit = find(program, menuFor.id);
      if (hit) {
        hit.node.cond = pick.dataset.pick;
        setCondButton(menuFor.button, hit.node.cond);
        changed();
      }
      closeMenu();
      return;
    }
    const chip = event.target.closest("[data-new]");
    if (chip) {
      closeMenu();
      addFromChip(chip);
      return;
    }
    const button = event.target.closest("button[data-act]");
    const hit = button && nodeOf(button);
    if (!hit) {
      if (!event.target.closest(".cond-menu")) closeMenu();
      return;
    }
    if (button.dataset.act === "cond") {
      const same = menuFor?.button === button;
      closeMenu();
      if (!same) openMenu(button, hit);
      return;
    }
    closeMenu();
    if (button.dataset.act === "delete") {
      hit.parent.splice(hit.index, 1);
      render();
    } else if (button.dataset.act === "not") {
      hit.node.not = !hit.node.not;
      setNotButton(button, hit.node.not);
    }
    changed();
  });

  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) closeMenu();
  });

  programEl.addEventListener("scroll", closeMenu);

  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      return;
    }
    const chip = event.target.closest?.("[data-new]");
    if (!chip || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    addFromChip(chip);
  });

  root.addEventListener("input", (event) => {
    const field = event.target.closest("[data-act]");
    const hit = field && nodeOf(field);
    if (!hit || field.dataset.act !== "count") return;
    hit.node.count = clampCount(field.value);
    changed();
  });

  root.addEventListener("change", (event) => {
    if (event.target.dataset.act !== "count") return;
    const hit = nodeOf(event.target);
    if (hit) event.target.value = String(hit.node.count);
  });

  render();

  return {
    setProgram(list) {
      program = normalize(list);
      render();
    },
    code(trace = false) {
      return toCode(program, trace);
    },
    get empty() {
      return program.length === 0;
    },
    highlight(id, state = "running") {
      for (const el of programEl.querySelectorAll(".running, .failed")) {
        el.classList.remove("running", "failed");
      }
      if (id == null) return;
      programEl.querySelector(`[data-id="${id}"]`)?.classList.add(state);
    },
    setLocked(locked) {
      if (locked) closeMenu();
      root.classList.toggle("locked", locked);
    },
  };
}
