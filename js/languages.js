import { t } from "./i18n.js";

export const LANGUAGES = {
  javascript: {
    label: "JavaScript",
    badge: "JS",
    about: t("about.javascript"),
    indent: "  ",
    log: 'log("hello")',
  },
  python: {
    label: "Python",
    badge: "Py",
    about: t("about.python"),
    indent: "    ",
    log: 'print("hello")',
  },
  java: {
    label: "Java",
    badge: "J",
    about: t("about.java"),
    indent: "  ",
    log: 'System.out.println("hello")',
  },
};

function protectStrings(text) {
  const strings = [];
  const out = text.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, (match) => {
    strings.push(match);
    return `\u0000${strings.length - 1}\u0000`;
  });
  return { out, restore: (s) => s.replace(/\u0000(\d+)\u0000/g, (_, i) => strings[Number(i)]) };
}

function splitArgs(text) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const c of text) {
    if (c === "(" || c === "[") depth += 1;
    if (c === ")" || c === "]") depth -= 1;
    if (c === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += c;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function pyExpr(expr) {
  return expr
    .replace(/\blen\s*\(\s*([A-Za-z_][\w.]*(?:\[[^\]]+\])*)\s*\)/g, "$1.length")
    .replace(/\bTrue\b/g, "true")
    .replace(/\bFalse\b/g, "false")
    .replace(/\bNone\b/g, "null")
    .replace(/\band\b/g, "&&")
    .replace(/\bor\b/g, "||")
    .replace(/\bnot\b\s*/g, "!")
    .replace(/\bprint\s*\(/g, "log(");
}

function compilePython(source) {
  const lines = source.replace(/\t/g, "    ").split("\n");
  const out = [];
  const topScope = { names: new Set(), skip: new Set(), at: 0 };
  const scopes = [topScope];
  const blocks = [{ indent: 0, scope: topScope }];
  let pending = null;
  let previous = null;
  const fail = (n, message) => {
    throw new SyntaxError(t("py.line", { n, message }));
  };

  lines.forEach((raw, index) => {
    const n = index + 1;
    const { out: safe, restore } = protectStrings(raw);
    const emit = (text) => out.push(restore(text));
    const hash = safe.indexOf("#");
    const code = hash >= 0 ? safe.slice(0, hash) : safe;
    if (!code.trim()) {
      if (hash >= 0 && !pending) {
        const commentIndent = safe.match(/^ */)[0].length;
        while (blocks.length > 1 && commentIndent < blocks[blocks.length - 1].indent) {
          blocks.pop();
          out.push("}");
        }
      }
      out.push(hash >= 0 ? `//${restore(safe.slice(hash + 1))}` : "");
      return;
    }

    const indent = code.match(/^ */)[0].length;
    const text = code.trim();
    const last = previous;
    previous = { n, text };
    if (pending) {
      if (indent <= blocks[blocks.length - 1].indent) fail(pending.n, t("py.expectIndent"));
      blocks.push({ indent, scope: pending.scope });
      pending = null;
    } else if (indent > blocks[blocks.length - 1].indent) {
      if (last && /^(def|while|if|elif|else|for)\b/.test(last.text)) {
        fail(last.n, t("py.colon"));
      }
      fail(n, t("py.unexpectedIndent"));
    } else {
      while (indent < blocks[blocks.length - 1].indent) {
        blocks.pop();
        out.push("}");
      }
      if (indent !== blocks[blocks.length - 1].indent) fail(n, t("py.badIndent"));
    }

    const scope = blocks[blocks.length - 1].scope;
    let m;
    if ((m = text.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*:$/))) {
      const params = splitArgs(m[2]);
      scope.skip.add(m[1]);
      emit(`function ${m[1]}(${params.join(", ")}) {`);
      const inner = { names: new Set(), skip: new Set(params), at: out.length };
      scopes.push(inner);
      pending = { n, scope: inner };
    } else if ((m = text.match(/^(while|if|elif)\s+(.+):$/))) {
      emit(`${m[1] === "elif" ? "else if" : m[1]} (${pyExpr(m[2])}) {`);
      pending = { n, scope };
    } else if (/^else\s*:$/.test(text)) {
      emit("else {");
      pending = { n, scope };
    } else if ((m = text.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\s*\((.*)\)\s*:$/))) {
      const args = splitArgs(m[2]).map(pyExpr);
      if (args.length < 1 || args.length > 3) fail(n, t("py.range"));
      const [start, end, stepBy] = args.length === 1 ? ["0", args[0], "1"] : [args[0], args[1], args[2] || "1"];
      const v = m[1];
      emit(`for (let ${v} = ${start}; ${v} < ${end}; ${v} += ${stepBy}) {`);
      pending = { n, scope };
    } else if (text.endsWith(":")) {
      fail(n, t("py.unsupported"));
    } else if (/^(def|while|if|elif|for)\b/.test(text) || text === "else") {
      fail(n, t("py.colon"));
    } else if (text === "pass") {
      out.push(";");
    } else if ((m = text.match(/^global\s+(.+)$/))) {
      for (const name of m[1].split(",")) scope.skip.add(name.trim());
    } else {
      const assign = text.match(/^([A-Za-z_]\w*)\s*=(?!=)/);
      if (assign) scope.names.add(assign[1]);
      emit(`${pyExpr(text)};`);
    }
  });

  if (pending) fail(pending.n, t("py.expectIndent"));
  while (blocks.length > 1) {
    blocks.pop();
    out.push("}");
  }
  for (const scope of [...scopes].sort((a, b) => b.at - a.at)) {
    const names = [...scope.names].filter((name) => !scope.skip.has(name));
    if (names.length) out.splice(scope.at, 0, `let ${names.join(", ")};`);
  }
  return out.join("\n");
}

const JAVA_TYPES = "int|boolean|double|float|long|char|String|var";

function compileJava(source) {
  const { out: safe, restore } = protectStrings(source);
  let code = safe.replace(/^\s*(import|package)\s+[^;]*;/gm, "");
  const cls = code.match(/\bclass\s+\w+[^{]*\{/);
  if (cls) {
    const start = cls.index + cls[0].length;
    const end = code.lastIndexOf("}");
    if (end < start) throw new SyntaxError(t("java.close"));
    code = code.slice(start, end);
  }
  code = code.replace(
    new RegExp(
      `^(\\s*)(?:(?:public|private|protected|static|final)\\s+)*(?:void|${JAVA_TYPES})(?:\\[\\])?\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)\\s*\\{`,
      "gm",
    ),
    (_, space, name, params) => {
      const names = params
        .split(",")
        .map((p) => p.trim().split(/\s+/).pop())
        .filter(Boolean);
      return `${space}function ${name}(${names.join(", ")}) {`;
    },
  );
  code = code
    .replace(new RegExp(`\\b(?:final\\s+)?(?:${JAVA_TYPES})(?:\\[\\])?\\s+([A-Za-z_]\\w*)\\s*(?=[=;,:])`, "g"), "let $1 ")
    .replace(/^(\s*)(?:(?:private|protected|public|static)\s+)+let\b/gm, "$1let")
    .replace(/\bSystem\.out\.print(?:ln)?\s*\(/g, "log(")
    .replace(/\btools\.showMessage\s*\(/g, "log(")
    .replace(/\bthis\./g, "");
  if (cls) {
    if (!/function\s+myProgram\s*\(/.test(code)) {
      throw new SyntaxError(t("java.main"));
    }
    code += "\nmyProgram();\n";
  }
  return restore(code);
}

export function compile(lang, source) {
  if (lang === "python") return compilePython(source);
  if (lang === "java") return compileJava(source);
  return source;
}

function jsToPy(expr) {
  const { out, restore } = protectStrings(expr);
  const converted = out
    .replace(/\btrue\b/g, "True")
    .replace(/\bfalse\b/g, "False")
    .replace(/&&/g, " and ")
    .replace(/\|\|/g, " or ")
    .replace(/!=/g, "\u0000NE\u0000")
    .replace(/!(?!=)/g, "not ")
    .replace(/\u0000NE\u0000/g, "!=")
    .replace(/\bArray\s*\(\s*\)/g, "[]")
    .replace(/([A-Za-z_][\w.]*(?:\[[^\]]+\])*)\.length\b/g, "len($1)")
    .replace(/([A-Za-z_]\w*)\s*\+\+/g, "$1 += 1")
    .replace(/;$/, "")
    .replace(/\s+/g, " ")
    .trim();
  return restore(converted);
}

function stripInlineComment(line) {
  let quote = "";
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (quote) {
      if (c === "\\") i += 1;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "/" && line[i + 1] === "/") return line.slice(0, i).trim();
  }
  return line.trim();
}

function logicalLines(src) {
  const text = src.replace(/\r/g, "").replace(/\/\*[\s\S]*?\*\//g, "\n");
  const lines = [];
  let buf = "";
  let paren = 0;
  const take = (piece) => {
    buf = buf ? `${buf} ${piece}` : piece;
    for (const c of piece) {
      if (c === "(") paren += 1;
      else if (c === ")") paren -= 1;
    }
    if (paren <= 0 && /[{};]$/.test(buf)) {
      lines.push(buf.replace(/\s+/g, " ").trim());
      buf = "";
      paren = 0;
    }
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      if (!buf) lines.push("");
      continue;
    }
    if (!buf && line.startsWith("//")) {
      lines.push(line);
      continue;
    }
    const code = stripInlineComment(line);
    if (code) take(code);
  }
  if (buf) lines.push(buf.replace(/\s+/g, " ").trim());
  return lines;
}

function commaAssignments(line) {
  const parts = [];
  let depth = 0;
  let current = "";
  for (const c of line) {
    if (c === "(" || c === "[") depth += 1;
    else if (c === ")" || c === "]") depth -= 1;
    if (c === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += c;
  }
  if (current.trim()) parts.push(current.trim());
  if (parts.length > 1 && parts.every((part) => /^(?:var\s+)?[A-Za-z_]\w*\s*=(?!=)/.test(part))) return parts;
  return null;
}

function toPython(js) {
  const out = [];
  const stack = [];
  const pad = () => "    ".repeat(stack.length);
  const markBody = () => {
    if (stack.length) stack[stack.length - 1].hasBody = true;
  };
  const open = (header) => {
    out.push(`${pad()}${header}`);
    stack.push({ hasBody: false });
  };
  const close = () => {
    const block = stack.pop();
    if (block && !block.hasBody) out.push(`${"    ".repeat(stack.length + 1)}pass`);
  };
  const emit = (text) => {
    markBody();
    out.push(`${pad()}${text}`);
  };
  const emitStatement = (statement) => {
    const pieces = commaAssignments(statement) || [statement];
    for (const piece of pieces) {
      const bare = piece.replace(/^var\s+/, "").replace(/;$/, "");
      if (/^return\b/.test(bare)) emit(`return ${jsToPy(bare.replace(/^return\s*/, ""))}`.trim());
      else if (bare === "break") emit("break");
      else emit(jsToPy(bare).replace(/\blog\(/g, "print("));
    }
  };

  for (const line of logicalLines(js)) {
    let m;
    if (!line) out.push("");
    else if (line === "}") close();
    else if ((m = line.match(/^\}\s*while\s*\((.*)\)\s*;?$/))) {
      open(`if not (${jsToPy(m[1])}):`);
      emit("break");
      close();
      close();
    } else if ((m = line.match(/^(?:\}\s*)?else if\s*\((.*)\)\s*\{$/))) {
      if (line.startsWith("}")) close();
      open(`elif ${jsToPy(m[1])}:`);
    } else if (/^(?:\}\s*)?else\s*\{$/.test(line)) {
      if (line.startsWith("}")) close();
      open("else:");
    } else if ((m = line.match(/^(while|if)\s*\((.*)\)\s*\{$/))) {
      markBody();
      open(`${m[1]} ${jsToPy(m[2])}:`);
    } else if ((m = line.match(/^for\s*\(\s*(?:let|var)?\s*(\w+)\s*=\s*(.+?)\s*;\s*\1\s*(<=|<)\s*(.+?)\s*;\s*\1\s*\+\+\s*\)\s*\{$/))) {
      markBody();
      const end = m[3] === "<=" ? `(${jsToPy(m[4])}) + 1` : jsToPy(m[4]);
      open(`for ${m[1]} in range(${jsToPy(m[2])}, ${end}):`);
    } else if ((m = line.match(/^function\s+(\w+)\s*\((.*)\)\s*\{$/))) {
      markBody();
      open(`def ${m[1]}(${m[2]}):`);
    } else if (line === "do {") {
      markBody();
      open("while True:");
    } else if (line.startsWith("//")) {
      emit(`#${line.slice(2)}`);
    } else emitStatement(line);
  }
  while (stack.length) close();
  return out.join("\n");
}

function trimBlank(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && !lines[start].trim()) start += 1;
  while (end > start && !lines[end - 1].trim()) end -= 1;
  return lines.slice(start, end);
}

function toJava(js) {
  const methods = [];
  const main = [];
  let depth = 0;
  let inMethod = false;
  for (const raw of js.split("\n")) {
    let line = raw.replace(/\blet (\w+)/g, "int $1").replace(/\blog\(/g, "System.out.println(");
    if (depth === 0 && /^function\s/.test(raw.trim())) {
      inMethod = true;
      line = line.replace(/^(\s*)function (\w+)\(/, "$1void $2(");
    }
    (inMethod ? methods : main).push(line);
    depth += (raw.match(/\{/g) || []).length - (raw.match(/\}/g) || []).length;
    if (depth === 0 && inMethod && raw.includes("}")) inMethod = false;
  }
  const indent = (lines, n) => lines.map((line) => (line.trim() ? `${" ".repeat(n)}${line}` : ""));
  const parts = ["import javakara.JavaKaraProgram;", "", "public class MyProgram extends JavaKaraProgram {"];
  const methodLines = trimBlank(methods);
  if (methodLines.length) parts.push(...indent(methodLines, 2), "");
  parts.push("  public void myProgram() {", ...indent(trimBlank(main), 4), "  }", "}", "");
  return parts.join("\n");
}

export function convert(js, lang) {
  if (lang === "python") return toPython(js);
  if (lang === "java") return toJava(js);
  return js;
}
