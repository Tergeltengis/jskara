import { highlight } from "./highlight.js";
import { getLocale, t } from "./i18n.js";
import { ACTION_ICONS, ACTION_LABELS, CONDITION_ICONS, CONDITION_LABELS } from "./icons.js";
import { LANGUAGES, convert } from "./languages.js";

// Guide content. Text may use `backticks` for inline code.
// A section's blocks are: { p }, { list: [] }, { steps: [] }, { code } (JavaScript,
// shown in the reader's current language), { actions: true }, { sensors: true },
// { player: true }, { keys: [[key, text]] }, { tip }.
const CONTENT = {
  en: {
    title: "How to program Kara",
    sections: [
      {
        id: "start",
        title: "Getting started",
        blocks: [
          { p: "Kara is a ladybug who lives on a grid. She does exactly what your program tells her, one command at a time." },
          {
            steps: [
              "Pick a world from the Challenges menu, or use the ‹ › arrows.",
              "Read the task under the title. Some worlds have several versions (buttons under the task); a good program solves all of them.",
              "Press the ⓘ button to see the Start and Goal of the world and the route Kara takes.",
              "Write your program in the editor, or build it from Blocks.",
              "Press Run. When the world matches the goal, the challenge is marked solved.",
            ],
          },
          { tip: "Stuck? The Solution button loads a sample program you can study and change." },
        ],
      },
      {
        id: "actions",
        title: "Moving Kara",
        blocks: [
          { p: "These commands change the world. Each one takes one step on the move counter." },
          { actions: true },
          { code: "kara.move();\nkara.turnRight();\nkara.move();\nkara.putLeaf();" },
        ],
      },
      {
        id: "sensors",
        title: "Sensors",
        blocks: [
          { p: "Sensors ask Kara a question. They answer `true` or `false` and never move her." },
          { sensors: true },
          { p: "Use `!` for “not”, `&&` for “and”, `||` for “or”." },
          { code: "if (kara.treeFront() && !kara.onLeaf()) {\n  kara.putLeaf();\n}" },
        ],
      },
      {
        id: "flow",
        title: "Loops and decisions",
        blocks: [
          { p: "A `while` loop repeats as long as its condition is true. This walks until a tree is in front:" },
          { code: "while (!kara.treeFront()) {\n  kara.move();\n}" },
          { p: "`if` / `else` picks one of two paths:" },
          { code: "if (kara.onLeaf()) {\n  kara.removeLeaf();\n} else {\n  kara.putLeaf();\n}" },
          { p: "A `for` loop repeats a fixed number of times:" },
          { code: "for (var i = 0; i < 4; i++) {\n  kara.move();\n  kara.turnRight();\n}" },
          { p: "Functions give a name to a group of commands so you can reuse them:" },
          { code: "function turnAround() {\n  kara.turnLeft();\n  kara.turnLeft();\n}\n\nturnAround();" },
          { tip: "A loop that never changes anything runs forever. Kara stops it and shows an error; press Stop at any time." },
        ],
      },
      {
        id: "player",
        title: "Running step by step",
        blocks: [
          { p: "The Player under the editor controls how your program runs." },
          { player: true },
          { p: "While the program runs, the line that made Kara's last move is highlighted in the editor (JavaScript only). If Kara crashes, that line turns red and the square she bumped into flashes." },
          { p: "Drag the Speed slider from Slow to Fast at any time, even while running." },
        ],
      },
      {
        id: "blocks",
        title: "Blocks mode",
        blocks: [
          { p: "Switch to Blocks above the editor to build programs without typing." },
          {
            list: [
              "Click a block in the palette, or drag it into the program. On a phone or tablet, press and hold a block, then drag it.",
              "Drop commands inside Repeat, While and If blocks to nest them.",
              "Click a condition to pick another sensor; click ✓/✗ to flip it to “not”.",
              "The preview shows the same program as code. “Open in Code mode” copies it to the editor.",
            ],
          },
        ],
      },
      {
        id: "rules",
        title: "Rules of the world",
        blocks: [
          {
            list: [
              "Trees block the way. Walking into one is an error.",
              "Mushrooms are pushed one square forward, unless a tree or another mushroom is behind them.",
              "Only one clover fits on a square. `putLeaf()` on a clover, or `removeLeaf()` on an empty square, is an error.",
              "The edges wrap around: walking off one side brings Kara back on the other.",
            ],
          },
          { p: "Reset puts the world back as it was. In Free play you can paint trees, clovers and mushrooms on the board, and click Kara to turn her." },
        ],
      },
      {
        id: "advanced",
        title: "World and tools",
        blocks: [
          { p: "Some harder worlds (sorting, Game of Life, Mandelbrot) don't need Kara to walk. They read and write the board directly:" },
          {
            list: [
              "`world.getSizeX()`, `world.getSizeY()`: width and height of the world.",
              "`world.isLeaf(x, y)`, `world.isTree(x, y)`: what is on a square.",
              "`world.setLeaf(x, y, true)`: put (or with `false`, remove) a clover.",
              "`world.clearAll()`: remove every clover.",
              "`tools.checkState()`: pause briefly so you can see the change.",
              "`tools.random(n)`: a random whole number from 0 to n.",
              "`log(\"text\")`: print a message under the program.",
            ],
          },
          { code: "for (var x = 0; x < world.getSizeX(); x++) {\n  world.setLeaf(x, 0, true);\n}\ntools.checkState();" },
          { p: "Squares are counted from 0, starting at the top-left corner." },
        ],
      },
      {
        id: "languages",
        title: "Languages and shortcuts",
        blocks: [
          { p: "Write in JavaScript, Python or Java with the language picker. The examples in this guide follow the language you picked. Your program is saved separately for each world and language." },
          {
            keys: [
              ["Ctrl / ⌘ + Enter", "Run the program"],
              ["Tab", "Indent"],
              ["Esc", "Close a dialog or menu"],
              ["Mouse wheel / − ⛶ +", "Zoom the board; drag to move it"],
            ],
          },
        ],
      },
    ],
  },
  mn: {
    title: "Караг хэрхэн програмчлах вэ",
    sections: [
      {
        id: "start",
        title: "Эхлэх",
        blocks: [
          { p: "Кара бол торон талбай дээр амьдардаг цох хорхой. Тэр таны програмын командыг нэг нэгээр нь яг таг гүйцэтгэнэ." },
          {
            steps: [
              "Сорилуудын цэснээс ертөнц сонго, эсвэл ‹ › сумыг ашигла.",
              "Гарчгийн доорх даалгаврыг унш. Зарим ертөнц хэд хэдэн хувилбартай (даалгаврын доорх товчнууд); сайн програм бүгдийг нь шийднэ.",
              "ⓘ товч дарж ертөнцийн Эхлэл, Зорилго болон Карагийн явах замыг хар.",
              "Засварлагчид програмаа бич, эсвэл Блокоор угсар.",
              "Ажиллуулах дар. Ертөнц зорилготой таарвал сорил шийдэгдсэнд тооцогдоно.",
            ],
          },
          { tip: "Гацсан уу? Шийдэл товч жишээ програм ачаална. Түүнийг судалж, өөрчилж болно." },
        ],
      },
      {
        id: "actions",
        title: "Караг хөдөлгөх",
        blocks: [
          { p: "Эдгээр командууд ертөнцийг өөрчилнө. Тус бүр алхмын тоолуурт нэг алхам нэмнэ." },
          { actions: true },
          { code: "kara.move();\nkara.turnRight();\nkara.move();\nkara.putLeaf();" },
        ],
      },
      {
        id: "sensors",
        title: "Мэдрэгчүүд",
        blocks: [
          { p: "Мэдрэгч Карагаас асуулт асууна. Хариу нь `true` эсвэл `false` бөгөөд Караг хөдөлгөхгүй." },
          { sensors: true },
          { p: "“Биш” бол `!`, “ба” бол `&&`, “эсвэл” бол `||` ашигла." },
          { code: "if (kara.treeFront() && !kara.onLeaf()) {\n  kara.putLeaf();\n}" },
        ],
      },
      {
        id: "flow",
        title: "Давталт ба нөхцөл",
        blocks: [
          { p: "`while` давталт нөхцөл нь үнэн байх хугацаанд давтана. Энэ нь урд нь мод гарах хүртэл алхана:" },
          { code: "while (!kara.treeFront()) {\n  kara.move();\n}" },
          { p: "`if` / `else` хоёр замаас нэгийг сонгоно:" },
          { code: "if (kara.onLeaf()) {\n  kara.removeLeaf();\n} else {\n  kara.putLeaf();\n}" },
          { p: "`for` давталт тогтсон тоогоор давтана:" },
          { code: "for (var i = 0; i < 4; i++) {\n  kara.move();\n  kara.turnRight();\n}" },
          { p: "Функц нь хэд хэдэн командыг нэрлэж, дахин ашиглах боломж олгоно:" },
          { code: "function turnAround() {\n  kara.turnLeft();\n  kara.turnLeft();\n}\n\nturnAround();" },
          { tip: "Юу ч өөрчлөхгүй давталт үүрд ажиллана. Кара түүнийг зогсоож алдаа харуулна; Зогсоох товчийг хэзээ ч дарж болно." },
        ],
      },
      {
        id: "player",
        title: "Алхам алхмаар ажиллуулах",
        blocks: [
          { p: "Засварлагчийн доорх Тоглуулагч програм хэрхэн ажиллахыг удирдана." },
          { player: true },
          { p: "Програм ажиллаж байх үед Карагийн сүүлийн хөдөлгөөнийг хийсэн мөр засварлагчид тодорно (зөвхөн JavaScript). Кара мөргөвөл тэр мөр улаан болж, мөргөсөн нүд анивчина." },
          { p: "Хурдны гулсуурыг Удаан-аас Хурдан хүртэл хэзээ ч, ажиллаж байхад ч чирж болно." },
        ],
      },
      {
        id: "blocks",
        title: "Блок горим",
        blocks: [
          { p: "Засварлагчийн дээрх Блок руу шилжиж, бичихгүйгээр програм угсар." },
          {
            list: [
              "Палитр дээрх блок дээр дар, эсвэл програм руу чирж оруул. Утас, таблет дээр блокийг удаан дараад чир.",
              "Давтах, Байх хооронд, Хэрэв блокуудын дотор командуудыг оруулж үүрлүүл.",
              "Нөхцөл дээр дарж өөр мэдрэгч сонго; ✓/✗ дарж “биш” болгож эргүүл.",
              "Урьдчилан харах хэсэг ижил програмыг код хэлбэрээр харуулна. “Код горимд нээх” түүнийг засварлагч руу хуулна.",
            ],
          },
        ],
      },
      {
        id: "rules",
        title: "Ертөнцийн дүрэм",
        blocks: [
          {
            list: [
              "Мод замыг хаана. Модруу алхвал алдаа гарна.",
              "Мөөгийг нэг нүд урагш түлхэнэ, гэхдээ ард нь мод эсвэл өөр мөөг байвал болохгүй.",
              "Нэг нүдэнд нэг л хошоонгор багтана. Хошоонгор дээр `putLeaf()`, хоосон нүдэнд `removeLeaf()` хийвэл алдаа гарна.",
              "Ирмэгүүд холбогдсон: нэг талаас гарвал Кара нөгөө талаас орж ирнэ.",
            ],
          },
          { p: "Эхнээс нь товч ертөнцийг анхны байдалд нь оруулна. Чөлөөт тоглоомд талбай дээр мод, хошоонгор, мөөг зурж, Кара дээр дарж эргүүлж болно." },
        ],
      },
      {
        id: "advanced",
        title: "Ертөнц ба хэрэгслүүд",
        blocks: [
          { p: "Зарим хэцүү ертөнцөд (эрэмбэлэх, Амьдралын тоглоом, Мандельброт) Кара алхах шаардлагагүй. Тэд талбайг шууд уншиж бичнэ:" },
          {
            list: [
              "`world.getSizeX()`, `world.getSizeY()`: ертөнцийн өргөн, өндөр.",
              "`world.isLeaf(x, y)`, `world.isTree(x, y)`: нүдэнд юу байгааг.",
              "`world.setLeaf(x, y, true)`: хошоонгор тавих (`false` бол авах).",
              "`world.clearAll()`: бүх хошоонгорыг арилгах.",
              "`tools.checkState()`: өөрчлөлтийг харуулахын тулд түр зогсох.",
              "`tools.random(n)`: 0-ээс n хүртэлх санамсаргүй бүхэл тоо.",
              "`log(\"text\")`: програмын доор мессеж бичих.",
            ],
          },
          { code: "for (var x = 0; x < world.getSizeX(); x++) {\n  world.setLeaf(x, 0, true);\n}\ntools.checkState();" },
          { p: "Нүднүүдийг зүүн дээд булангаас эхлэн 0-ээс тоолно." },
        ],
      },
      {
        id: "languages",
        title: "Хэлүүд ба товчлол",
        blocks: [
          { p: "Хэл сонгогчоор JavaScript, Python эсвэл Java дээр бич. Энэ зааврын жишээнүүд таны сонгосон хэлээр харагдана. Програм тань ертөнц болон хэл бүрт тусдаа хадгалагдана." },
          {
            keys: [
              ["Ctrl / ⌘ + Enter", "Програмыг ажиллуулах"],
              ["Tab", "Догол мөр"],
              ["Esc", "Цонх эсвэл цэс хаах"],
              ["Хулганы дугуй / − ⛶ +", "Талбайг томруулах; чирж зөөх"],
            ],
          },
        ],
      },
    ],
  },
};

const ACTION_CODE = {
  move: "kara.move()",
  turnLeft: "kara.turnLeft()",
  turnRight: "kara.turnRight()",
  putLeaf: "kara.putLeaf()",
  removeLeaf: "kara.removeLeaf()",
};

const SENSOR_CODE = {
  treeFront: "kara.treeFront()",
  treeLeft: "kara.treeLeft()",
  treeRight: "kara.treeRight()",
  mushroomFront: "kara.mushroomFront()",
  onLeaf: "kara.onLeaf()",
};

const CLOSE_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>`;

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
}

function inline(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function codeIn(lang, js) {
  let source = js;
  try {
    source = convert(js, lang);
  } catch {
    lang = "javascript";
  }
  return `<pre class="guide-code"><span class="guide-lang">${LANGUAGES[lang].label}</span>${highlight(source, lang)}</pre>`;
}

/**
 * Builds the guide dialog once and returns open().
 * getLang() gives the editor's current language, so code samples match it.
 * playerIcons: SVG strings for reset, step, play, pause, stop.
 */
export function createGuide({ getLang, playerIcons }) {
  const content = CONTENT[getLocale()] || CONTENT.en;
  const dialog = document.createElement("dialog");
  dialog.className = "tutorial guide";
  dialog.setAttribute("aria-labelledby", "guide-title");
  document.body.appendChild(dialog);

  function renderBlock(block, lang) {
    if (block.p) return `<p>${inline(block.p)}</p>`;
    if (block.tip) return `<p class="guide-tip">${inline(block.tip)}</p>`;
    if (block.list) return `<ul>${block.list.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`;
    if (block.steps) return `<ol class="guide-steps">${block.steps.map((item) => `<li>${inline(item)}</li>`).join("")}</ol>`;
    if (block.code) return codeIn(lang, block.code);
    if (block.actions || block.sensors) {
      const icons = block.actions ? ACTION_ICONS : CONDITION_ICONS;
      const labels = block.actions ? ACTION_LABELS : CONDITION_LABELS;
      const code = block.actions ? ACTION_CODE : SENSOR_CODE;
      return `<ul class="guide-cmds">${Object.keys(code)
        .map((key) => `<li><span class="guide-ico">${icons[key]}</span><code>${escapeHtml(convert(`${code[key]};`, lang).replace(/;\s*$/, ""))}</code><span>${escapeHtml(labels[key])}</span></li>`)
        .join("")}</ul>`;
    }
    if (block.player) {
      const rows = [
        ["play", "run", "guide.run"],
        ["pause", "pause", "guide.pause"],
        ["step", "step", "guide.step"],
        ["stop", "stop", "guide.stop"],
        ["reset", "reset", "guide.reset"],
      ];
      return `<ul class="guide-cmds">${rows
        .map(([icon, label, text]) => `<li><span class="guide-ico">${playerIcons[icon]}</span><strong>${escapeHtml(t(label))}</strong><span>${escapeHtml(t(text))}</span></li>`)
        .join("")}</ul>`;
    }
    if (block.keys) {
      return `<dl class="guide-keys">${block.keys.map(([key, text]) => `<dt><kbd>${escapeHtml(key)}</kbd></dt><dd>${inline(text)}</dd>`).join("")}</dl>`;
    }
    return "";
  }

  function render() {
    const lang = getLang();
    dialog.innerHTML = `
      <div class="tut-head">
        <div>
          <p class="tut-kicker">${t("guide.kicker")}</p>
          <h2 id="guide-title">${escapeHtml(content.title)}</h2>
        </div>
        <button class="step-btn" type="button" data-guide="close" aria-label="${t("tutorial.close")}" title="${t("tutorial.close")}">${CLOSE_ICON}</button>
      </div>
      <div class="guide-layout">
        <nav class="guide-nav" aria-label="${t("guide.contents")}">
          ${content.sections.map((section, i) => `<a href="#guide-${section.id}" data-section="${section.id}"><span>${i + 1}</span>${escapeHtml(section.title)}</a>`).join("")}
        </nav>
        <div class="guide-body" tabindex="0">
          ${content.sections
            .map((section, i) => `<section id="guide-${section.id}" data-section="${section.id}"><h3><span>${i + 1}</span>${escapeHtml(section.title)}</h3>${section.blocks.map((block) => renderBlock(block, lang)).join("")}</section>`)
            .join("")}
        </div>
      </div>`;
    const body = dialog.querySelector(".guide-body");
    const links = [...dialog.querySelectorAll(".guide-nav a")];
    const markActive = () => {
      const top = body.getBoundingClientRect().top + 24;
      let current = links[0].dataset.section;
      for (const section of body.querySelectorAll("section")) {
        if (section.getBoundingClientRect().top <= top) current = section.dataset.section;
      }
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) current = links[links.length - 1].dataset.section;
      for (const link of links) link.toggleAttribute("aria-current", link.dataset.section === current);
      // On phones the contents are a scrolling row: keep the active one visible.
      const nav = dialog.querySelector(".guide-nav");
      const active = nav.querySelector("[aria-current]");
      if (active && nav.scrollWidth > nav.clientWidth) {
        const left = active.offsetLeft - nav.offsetLeft;
        if (left < nav.scrollLeft || left + active.offsetWidth > nav.scrollLeft + nav.clientWidth) {
          nav.scrollLeft = left - 12;
        }
      }
    };
    body.addEventListener("scroll", markActive, { passive: true });
    for (const link of links) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        body.querySelector(`section[data-section="${link.dataset.section}"]`).scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    return markActive;
  }

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-guide=close]")) dialog.close();
  });

  return function open() {
    const markActive = render();
    dialog.showModal();
    markActive(); // measure once the dialog is visible
    dialog.querySelector(".guide-body").focus({ preventScroll: true });
  };
}
