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

const SYNTAX = {
  javascript: {
    comment: String.raw`//.*|/\*[\s\S]*?(?:\*/|$)`,
    string: String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|` + "`(?:\\\\.|[^`\\\\])*`?",
    keywords: "async await break case const continue default do else for function if in let new of return switch var while",
    literals: "true false null undefined",
    types: "",
    builtins: "log console Math",
    definers: "function",
  },
  python: {
    comment: "#.*",
    string: String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`,
    keywords: "and break continue def elif else for global if in is not or pass return while",
    literals: "True False None",
    types: "",
    builtins: "print range len",
    definers: "def",
  },
  java: {
    comment: String.raw`//.*|/\*[\s\S]*?(?:\*/|$)`,
    string: String.raw`"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?`,
    keywords: "break case class continue default do else extends final for if import new private protected public return static switch while",
    literals: "true false null",
    types: "void int boolean double long char String JavaKaraProgram",
    builtins: "System out println",
    definers: "void int boolean double String",
  },
};

const words = (list) => new Set(list.split(" ").filter(Boolean));

const RULES = Object.fromEntries(
  Object.entries(SYNTAX).map(([lang, syntax]) => [
    lang,
    {
      pattern: new RegExp(
        `(${syntax.comment})|(${syntax.string})|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_$][\\w$]*)|(\\s+)|([\\s\\S])`,
        "g",
      ),
      keywords: words(syntax.keywords),
      literals: words(syntax.literals),
      types: words(syntax.types),
      builtins: words(syntax.builtins),
      definers: words(syntax.definers),
    },
  ]),
);

const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const span = (kind, text) => `<span class="tok-${kind}">${escape(text)}</span>`;

export function highlight(source, lang) {
  const rules = RULES[lang] ?? RULES.javascript;
  let html = "";
  let previousWord = "";
  let previousChar = "";
  let match;
  rules.pattern.lastIndex = 0;
  while ((match = rules.pattern.exec(source))) {
    const [text, comment, string, number, word, space] = match;
    if (comment) html += span("comment", text);
    else if (string) html += span("string", text);
    else if (number) html += span("number", text);
    else if (word) {
      const rest = source.slice(rules.pattern.lastIndex);
      const isCall = /^\s*\(/.test(rest);
      let kind = "";
      if (previousChar === "." && previousWord === "kara" && KARA_METHODS.has(word)) kind = "method";
      else if (rules.keywords.has(word)) kind = "keyword";
      else if (rules.literals.has(word)) kind = "number";
      else if (word === "kara") kind = "kara";
      else if (rules.definers.has(previousWord) && isCall) kind = "def";
      else if (rules.types.has(word)) kind = "type";
      else if (rules.builtins.has(word)) kind = "builtin";
      else if (isCall) kind = "call";
      html += kind ? span(kind, text) : escape(text);
      previousWord = word;
      previousChar = "";
      continue;
    } else if (space) html += text;
    else html += span(/[{}()[\]]/.test(text) ? "bracket" : "punct", text);
    if (!space) previousChar = text;
  }
  return html;
}
