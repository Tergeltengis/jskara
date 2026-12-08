const TOOL_METHODS = new Set(["checkState"]);

const KARA_METHODS = new Set([
  "move",
  "turnLeft",
  "turnRight",
  "putLeaf",
  "removeLeaf",
  "treeFront",
  "treeLeft",
  "treeRight",
  "mushroomFront",
  "onLeaf",
]);

function isIdent(ch) {
  return /[A-Za-z0-9_$]/.test(ch || "");
}

function isIdentStart(ch) {
  return /[A-Za-z_$]/.test(ch || "");
}

function scanLineComment(src, i) {
  const nl = src.indexOf("\n", i);
  return nl === -1 ? src.length : nl;
}

function scanBlockComment(src, i) {
  const end = src.indexOf("*/", i + 2);
  return end === -1 ? src.length : end + 2;
}

function scanQuoted(src, i) {
  const q = src[i];
  i += 1;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === q) return i + 1;
    i += 1;
  }
  return i;
}

function scanTemplate(src, i) {
  i += 1;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === "`") return i + 1;
    if (src[i] === "$" && src[i + 1] === "{") {
      i = scanBalanced(src, i + 1, "{", "}");
      continue;
    }
    i += 1;
  }
  return i;
}

function skipTriviaForward(src, i) {
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === " " || c === "\n" || c === "\t" || c === "\r") {
      i += 1;
      continue;
    }
    if (c === "/" && n === "/") {
      i = scanLineComment(src, i);
      continue;
    }
    if (c === "/" && n === "*") {
      i = scanBlockComment(src, i);
      continue;
    }
    break;
  }
  return i;
}

function skipTriviaBackward(src, i) {
  while (i > 0) {
    const c = src[i - 1];
    if (c === " " || c === "\n" || c === "\t" || c === "\r") {
      i -= 1;
      continue;
    }
    if (c === "/" && src[i - 2] === "*") {
      const start = src.lastIndexOf("/*", i - 2);
      i = start === -1 ? 0 : start;
      continue;
    }
    break;
  }
  return i;
}

function keywordBefore(src, index) {
  const end = skipTriviaBackward(src, index);
  let start = end;
  while (start > 0 && isIdent(src[start - 1])) start -= 1;
  if (start === end) return "";
  return src.slice(start, end);
}

function readIdent(src, i) {
  let j = i + 1;
  while (j < src.length && isIdent(src[j])) j += 1;
  return [src.slice(i, j), j];
}

function scanBalanced(src, openIndex, open, close) {
  let depth = 0;
  let i = openIndex;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === "/" && n === "/") {
      i = scanLineComment(src, i);
      continue;
    }
    if (c === "/" && n === "*") {
      i = scanBlockComment(src, i);
      continue;
    }
    if (c === '"' || c === "'") {
      i = scanQuoted(src, i);
      continue;
    }
    if (c === "`") {
      i = scanTemplate(src, i);
      continue;
    }
    if (c === open) depth += 1;
    else if (c === close) {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  return i;
}

function findBodyBrace(src, afterKeyword, word) {
  let i = skipTriviaForward(src, afterKeyword);
  if (word !== "do") {
    if (src[i] !== "(") return -1;
    i = skipTriviaForward(src, scanBalanced(src, i, "(", ")"));
  }
  return src[i] === "{" ? i : -1;
}

function looksLikeArrow(src, i) {
  i = skipTriviaForward(src, i);
  if (src.startsWith("async", i) && !isIdent(src[i + 5] || "")) {
    i = skipTriviaForward(src, i + 5);
  }
  if (src[i] === "(") {
    const after = skipTriviaForward(src, scanBalanced(src, i, "(", ")"));
    return src.startsWith("=>", after);
  }
  if (isIdentStart(src[i] || "")) {
    const [, end] = readIdent(src, i);
    return src.startsWith("=>", skipTriviaForward(src, end));
  }
  return false;
}

function arrowAsyncIndex(src, i) {
  i = skipTriviaForward(src, i);
  if (src.startsWith("async", i) && !isIdent(src[i + 5] || "")) return -1;
  if (src[i] === "(" || isIdentStart(src[i] || "")) return i;
  return -1;
}

function collect(src) {
  const fnNames = new Set();
  visit(src, fnNames, null);
  const insertions = [];
  visit(src, fnNames, insertions);
  return insertions;
}

function visit(src, fnNames, insertions) {
  const push = (at, text) => {
    if (insertions) insertions.push({ at, text });
  };
  let i = 0;

  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === "/" && n === "/") {
      i = scanLineComment(src, i);
      continue;
    }
    if (c === "/" && n === "*") {
      i = scanBlockComment(src, i);
      continue;
    }
    if (c === '"' || c === "'") {
      i = scanQuoted(src, i);
      continue;
    }
    if (c === "`") {
      i = scanTemplate(src, i);
      continue;
    }
    if (!isIdentStart(c)) {
      i += 1;
      continue;
    }

    const [word, end] = readIdent(src, i);
    const before = keywordBefore(src, i);

    if ((word === "while" || word === "for" || word === "do") && before !== ".") {
      const brace = findBodyBrace(src, end, word);
      if (brace >= 0) push(brace + 1, "await kara._beat();");
    }

    if (word === "function" && before !== "async" && before !== ".") {
      push(i, "async ");
      const nameAt = skipTriviaForward(src, end);
      if (isIdentStart(src[nameAt] || "")) {
        const [name] = readIdent(src, nameAt);
        fnNames.add(name);
      }
    }

    if ((word === "const" || word === "let" || word === "var") && before !== ".") {
      const nameAt = skipTriviaForward(src, end);
      if (isIdentStart(src[nameAt] || "")) {
        const [name, nameEnd] = readIdent(src, nameAt);
        const eq = skipTriviaForward(src, nameEnd);
        if (src[eq] === "=") {
          const valueAt = skipTriviaForward(src, eq + 1);
          if (src.startsWith("function", valueAt) && !isIdent(src[valueAt + 8] || "")) {
            fnNames.add(name);
          } else if (looksLikeArrow(src, valueAt)) {
            fnNames.add(name);
            const asyncAt = arrowAsyncIndex(src, valueAt);
            if (asyncAt >= 0) push(asyncAt, "async ");
          }
        }
      }
    }

    if ((word === "kara" || word === "tools") && before !== ".") {
      const dot = skipTriviaForward(src, end);
      if (src[dot] === ".") {
        const methodAt = skipTriviaForward(src, dot + 1);
        if (isIdentStart(src[methodAt] || "")) {
          const [method, methodEnd] = readIdent(src, methodAt);
          const call = skipTriviaForward(src, methodEnd);
          const methods = word === "kara" ? KARA_METHODS : TOOL_METHODS;
          if (methods.has(method) && src[call] === "(" && before !== "await") {
            push(i, "await ");
          }
        }
      }
    } else if (fnNames.has(word) && before !== "." && before !== "function" && before !== "await") {
      const call = skipTriviaForward(src, end);
      if (src[call] === "(") push(i, "await ");
    }

    i = end;
  }
}

export function instrument(source) {
  const insertions = collect(source);
  const byIndex = new Map();
  for (const item of insertions) {
    byIndex.set(item.at, (byIndex.get(item.at) || "") + item.text);
  }
  const points = [...byIndex.keys()].sort((a, b) => b - a);
  let out = source;
  for (const at of points) out = out.slice(0, at) + byIndex.get(at) + out.slice(at);
  return out;
}
