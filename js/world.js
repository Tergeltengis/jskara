import { t } from "./i18n.js";

export const DIRS = [
  { x: 0, y: -1, name: "north" },
  { x: 1, y: 0, name: "east" },
  { x: 0, y: 1, name: "south" },
  { x: -1, y: 0, name: "west" },
];

export function key(x, y) {
  return `${x},${y}`;
}

export function cloneWorld(world) {
  return {
    cols: world.cols,
    rows: world.rows,
    kara: { ...world.kara },
    trees: new Set(world.trees),
    leaves: new Set(world.leaves),
    mushrooms: world.mushrooms.map((m) => ({ ...m })),
    nextMushroomId: world.nextMushroomId,
  };
}

export function makeWorld(cols, rows) {
  const trees = new Set();
  for (let x = 0; x < cols; x += 1) {
    trees.add(key(x, 0));
    trees.add(key(x, rows - 1));
  }
  for (let y = 1; y < rows - 1; y += 1) {
    trees.add(key(0, y));
    trees.add(key(cols - 1, y));
  }
  return {
    cols,
    rows,
    kara: { x: 1, y: 1, dir: 1 },
    trees,
    leaves: new Set(),
    mushrooms: [],
    nextMushroomId: 1,
  };
}

// # tree, . clover, $ mushroom, * mushroom on clover,
// Kara: @ or > (east), ^ (north), v (south), < (west), + (east, on a clover)
export function parseWorld(map) {
  const lines = map.replace(/^\n+|\s+$/g, "").split("\n");
  const rows = lines.length;
  const cols = Math.max(...lines.map((line) => line.length));
  const world = makeWorld(cols, rows);
  world.trees.clear();
  lines.forEach((line, y) => {
    for (let x = 0; x < cols; x += 1) {
      const c = line[x] || " ";
      if (c === "#") world.trees.add(key(x, y));
      if (c === "." || c === "*" || c === "+") world.leaves.add(key(x, y));
      if (c === "$" || c === "*") {
        world.mushrooms.push({ id: world.nextMushroomId, x, y });
        world.nextMushroomId += 1;
      }
      const dir = "^>v<".indexOf(c);
      if (c === "@" || c === "+") world.kara = { x, y, dir: 1 };
      else if (dir >= 0) world.kara = { x, y, dir };
    }
  });
  return world;
}

export function inBounds(world, x, y) {
  return x >= 0 && y >= 0 && x < world.cols && y < world.rows;
}

export function ahead(world, dir = world.kara.dir) {
  const d = DIRS[dir];
  return { x: world.kara.x + d.x, y: world.kara.y + d.y };
}

export function treeAt(world, x, y) {
  return world.trees.has(key(x, y));
}

export function leafAt(world, x, y) {
  return world.leaves.has(key(x, y));
}

export function mushroomAt(world, x, y) {
  return world.mushrooms.find((m) => m.x === x && m.y === y) || null;
}

export class KaraError extends Error {
  constructor(message, x, y) {
    super(message);
    this.name = "KaraError";
    this.x = x;
    this.y = y;
  }
}

function wrapTo(world, x, y) {
  return {
    x: ((x % world.cols) + world.cols) % world.cols,
    y: ((y % world.rows) + world.rows) % world.rows,
  };
}

export function treeOnSide(world, turn) {
  const dir = (world.kara.dir + turn + 4) % 4;
  const raw = ahead(world, dir);
  const cell = wrapTo(world, raw.x, raw.y);
  return treeAt(world, cell.x, cell.y);
}

export function moveKara(world) {
  const raw = ahead(world);
  const next = wrapTo(world, raw.x, raw.y);
  if (treeAt(world, next.x, next.y)) {
    throw new KaraError(t("err.tree"), next.x, next.y);
  }
  const mushroom = mushroomAt(world, next.x, next.y);
  if (mushroom) {
    const d = DIRS[world.kara.dir];
    const beyond = wrapTo(world, next.x + d.x, next.y + d.y);
    if (treeAt(world, beyond.x, beyond.y)) {
      throw new KaraError(t("err.pushTree"), beyond.x, beyond.y);
    }
    if (mushroomAt(world, beyond.x, beyond.y)) {
      throw new KaraError(t("err.pushMushroom"), beyond.x, beyond.y);
    }
    mushroom.x = beyond.x;
    mushroom.y = beyond.y;
  }
  world.kara.x = next.x;
  world.kara.y = next.y;
}

export function turnKara(world, amount) {
  world.kara.dir = (world.kara.dir + amount + 4) % 4;
}

export function setLeaf(world, x, y, put) {
  if (!inBounds(world, x, y) || treeAt(world, x, y)) return;
  if (put) world.leaves.add(key(x, y));
  else world.leaves.delete(key(x, y));
}

export function clearLeaves(world) {
  world.leaves.clear();
}

export function putLeaf(world) {
  const { x, y } = world.kara;
  if (world.leaves.has(key(x, y))) {
    throw new KaraError(t("err.hasLeaf"), x, y);
  }
  world.leaves.add(key(x, y));
}

export function removeLeaf(world) {
  const { x, y } = world.kara;
  const id = key(x, y);
  if (!world.leaves.has(id)) {
    throw new KaraError(t("err.noLeaf"), x, y);
  }
  world.leaves.delete(id);
}

export function paint(world, tool, x, y) {
  const id = key(x, y);
  const onKara = world.kara.x === x && world.kara.y === y;
  if (tool === "erase") {
    world.trees.delete(id);
    world.leaves.delete(id);
    world.mushrooms = world.mushrooms.filter((m) => m.x !== x || m.y !== y);
    return;
  }
  if (tool === "tree") {
    if (onKara) throw new KaraError(t("err.treeOnKara"));
    world.mushrooms = world.mushrooms.filter((m) => m.x !== x || m.y !== y);
    world.leaves.delete(id);
    world.trees.add(id);
    return;
  }
  if (tool === "leaf") {
    if (world.trees.has(id)) throw new KaraError(t("err.leafOnTree"));
    if (world.leaves.has(id)) world.leaves.delete(id);
    else world.leaves.add(id);
    return;
  }
  if (tool === "mushroom") {
    if (onKara) throw new KaraError(t("err.karaThere"));
    if (world.trees.has(id)) throw new KaraError(t("err.mushroomOnTree"));
    if (mushroomAt(world, x, y)) {
      world.mushrooms = world.mushrooms.filter((m) => m.x !== x || m.y !== y);
      return;
    }
    world.mushrooms.push({ id: world.nextMushroomId, x, y });
    world.nextMushroomId += 1;
    return;
  }
  if (tool === "kara") {
    if (world.trees.has(id) || mushroomAt(world, x, y)) {
      throw new KaraError(t("err.karaBlocked"));
    }
    if (onKara) turnKara(world, 1);
    else {
      world.kara.x = x;
      world.kara.y = y;
    }
  }
}
