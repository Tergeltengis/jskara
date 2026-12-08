import { parseWorld } from "./world.js";

function load(data) {
  return {
    cols: data.cols,
    rows: data.rows,
    kara: { ...data.kara },
    trees: new Set(data.trees),
    leaves: new Set(data.leaves),
    mushrooms: [],
    nextMushroomId: 1,
  };
}

function sameState(world, expect) {
  if (!expect) return true;
  if (world.leaves.size !== expect.leaves.length) return false;
  for (const leaf of expect.leaves) if (!world.leaves.has(leaf)) return false;
  if (expect.kara && (world.kara.x !== expect.kara.x || world.kara.y !== expect.kara.y)) return false;
  return true;
}

function fromMap(map) {
  return () => parseWorld(map);
}

export const LEVELS = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  free: "Free play",
};

export const tasks = [
  {
    id: "gettingstarted1_eat_leaves",
    level: "easy",
    title: "Kara and the clovers",
    prompt: "Lead Kara to the next tree. On every square, pick up a clover if there is one, otherwise put one down. Stop when the tree is reached.",
    starter: "",
    solution: "function invertLeaf() {\r\n  if (kara.onLeaf()) {\r\n    kara.removeLeaf();\r\n  }\r\n  else {\r\n    kara.putLeaf();\r\n  }\r\n}\r\n\r\ninvertLeaf();\r\nwhile (!kara.treeFront()) {\r\n  kara.move();\r\n  invertLeaf();\r\n}\n",
    endless: false,
    scenarios: [
    { name: "Cloverleaf trail 1", nameMn: "Хошоонгорын зам 1", world: {"cols":9,"rows":1,"kara":{"x":0,"y":0,"dir":1},"trees":["8,0"],"leaves":["0,0","2,0","7,0","6,0","4,0"]}, expect: {"leaves":["1,0","3,0","5,0"]} },
    { name: "Cloverleaf trail 2", nameMn: "Хошоонгорын зам 2", world: {"cols":9,"rows":1,"kara":{"x":0,"y":0,"dir":1},"trees":["8,0"],"leaves":["2,0","3,0","6,0","4,0"]}, expect: {"leaves":["0,0","1,0","5,0","7,0"]} },
    { name: "Cloverleaf trail 3", nameMn: "Хошоонгорын зам 3", world: {"cols":2,"rows":1,"kara":{"x":0,"y":0,"dir":1},"trees":["1,0"],"leaves":["0,0"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Кара ба хошоонгор",
      prompt: "Караг дараагийн мод хүртэл хүргэ. Нүд бүрт хошоонгор байвал ав, байхгүй бол тавь. Модонд хүрмэгц зогс.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gettingstarted1_tunnel_1",
    level: "easy",
    title: "Tunnel entrance",
    prompt: "Find the entrance of a tunnel and stop on the first square inside it, with a tree on both sides. Some tunnels begin with a wall on only one side.",
    starter: "",
    solution: "while (! (kara.treeLeft() && kara.treeRight())) {\n  kara.move();\n}\n",
    endless: false,
    scenarios: [
    { name: "Tunnel entry 1", nameMn: "Хонгилын ам 1", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":1},"trees":["3,0","4,0","5,0","6,0","7,0","5,2","6,2","7,2","8,2"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":5,"y":1}} },
    { name: "Tunnel entry 2", nameMn: "Хонгилын ам 2", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":1},"trees":["3,0","4,0","5,0","6,0","7,0","5,2","6,2","7,2","8,2","3,2","4,2"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":3,"y":1}} },
    { name: "Tunnel entry 3", nameMn: "Хонгилын ам 3", world: {"cols":9,"rows":3,"kara":{"x":3,"y":1,"dir":1},"trees":["3,0","4,0","5,0","6,0","7,0","5,2","6,2","7,2","8,2","3,2","4,2","8,0"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":3,"y":1}} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Хонгилын ам",
      prompt: "Хонгилын амыг олж, доторх эхний нүдэнд зогс. Тэнд хоёр талд чинь мод байна. Зарим хонгил эхлээд зөвхөн нэг талдаа ханатай.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gettingstarted1_tunnel_2",
    level: "easy",
    title: "Tunnel exit",
    prompt: "Walk through the tunnel and stop on the first square after it. Do not follow a wall that is only on one side.",
    starter: "",
    solution: "while (! (kara.treeLeft() && kara.treeRight())) {\r\n  kara.move();\r\n}\r\n\r\nwhile (kara.treeLeft() && kara.treeRight()) {\r\n  kara.move();\r\n}\n",
    endless: false,
    scenarios: [
    { name: "Tunnel exit 1", nameMn: "Хонгилын гарц 1", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":1},"trees":["3,0","4,0","5,0","5,2","6,2","7,2","8,2","3,2","4,2","2,0","1,0"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":6,"y":1}} },
    { name: "Tunnel exit 2", nameMn: "Хонгилын гарц 2", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":1},"trees":["3,0","4,0","5,0","6,0","7,0","5,2","3,2","4,2","8,0","2,2","1,2"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":6,"y":1}} },
    { name: "Tunnel exit 3", nameMn: "Хонгилын гарц 3", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":1},"trees":["3,0","4,0","5,0","5,2","3,2","4,2"],"leaves":[]}, expect: {"leaves":[],"kara":{"x":6,"y":1}} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Хонгилын гарц",
      prompt: "Хонгилоор гарч, хонгилын дараах эхний нүдэнд зогс. Зөвхөн нэг талдаа байгаа ханыг бүү дага.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gettingstarted2_findleaf_1",
    level: "easy",
    title: "Clover in the forest I",
    prompt: "A clover is straight ahead. Trees are in the way, but no two trees touch. Walk around them and pick the clover up.",
    starter: "",
    solution: "while (! kara.onLeaf()) {\n  if (kara.treeFront()) {\n    kara.turnLeft();\n    kara.move();\n    kara.turnRight();\n    kara.move();\n    kara.move();\n    kara.turnRight();\n    kara.move();\n    kara.turnLeft();\n  }\n  else {\n    kara.move();\n  }\n}\nkara.removeLeaf();\n",
    endless: false,
    scenarios: [
    { name: "Simple forest 1", nameMn: "Энгийн ой 1", world: {"cols":9,"rows":2,"kara":{"x":0,"y":1,"dir":1},"trees":["2,1","4,1","6,1"],"leaves":["8,1"]}, expect: {"leaves":[]} },
    { name: "Simple forest 2", nameMn: "Энгийн ой 2", world: {"cols":9,"rows":2,"kara":{"x":1,"y":1,"dir":1},"trees":["2,1","4,1","6,1"],"leaves":["7,1"]}, expect: {"leaves":[]} },
    { name: "Simple forest 3", nameMn: "Энгийн ой 3", world: {"cols":9,"rows":2,"kara":{"x":4,"y":1,"dir":1},"trees":[],"leaves":["4,1"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Ойд хошоонгор хайх I",
      prompt: "Хошоонгор шууд урд чинь байна. Замд мод байгаа ч хоёр мод зэрэгцэхгүй. Тойроод хошоонгорыг ав.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gettingstarted2_findleaf_2",
    level: "easy",
    title: "Clover in the forest II",
    prompt: "Same search, but now several trees can stand side by side. Walk around them and pick the clover up.",
    starter: "",
    solution: "function followTrees() {\n  while (kara.treeRight()) {\n    kara.move();\n  }\n}\n\nwhile (! kara.onLeaf()) {\n  if (kara.treeFront()) {\n    kara.turnLeft();\n    kara.move();\n    kara.turnRight();\n    kara.move();\n\n    followTrees();\n\n    kara.turnLeft();\n    kara.move();\n    kara.turnRight();\n  }\n  else {\n    kara.move();\n  }\n}\nkara.removeLeaf();\n",
    endless: false,
    scenarios: [
    { name: "Difficult forest 1", nameMn: "Хэцүү ой 1", world: {"cols":9,"rows":2,"kara":{"x":0,"y":1,"dir":1},"trees":["2,1","4,1","6,1","5,1","1,1"],"leaves":["7,1"]}, expect: {"leaves":[]} },
    { name: "Difficult forest 2", nameMn: "Хэцүү ой 2", world: {"cols":9,"rows":2,"kara":{"x":0,"y":1,"dir":1},"trees":["2,1","4,1","5,1","3,1"],"leaves":["7,1"]}, expect: {"leaves":[]} },
    { name: "Difficult forest 3", nameMn: "Хэцүү ой 3", world: {"cols":9,"rows":2,"kara":{"x":0,"y":1,"dir":1},"trees":["2,1","5,1"],"leaves":["7,1"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Ойд хошоонгор хайх II",
      prompt: "Өмнөхтэй адил, гэхдээ хэд хэдэн мод зэрэгцэж болно. Тойроод хошоонгорыг ав.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gettingstarted2_findleaf_3",
    level: "easy",
    title: "Clover in the forest III",
    prompt: "The paths loop. Every path square has exactly two open neighbours. Follow the path, find the clover, and pick it up.",
    starter: "",
    solution: "while (! kara.onLeaf()) {\n  if (!kara.treeLeft()) {\n    kara.turnLeft();\n    kara.move();\n  }\n  else if (!kara.treeFront()) {\n    kara.move();\n  }\n  else if (!kara.treeRight()) {\n    kara.turnRight();\n    kara.move();\n  }\n}\nkara.removeLeaf();\n",
    endless: false,
    scenarios: [
    { name: "Forest with circuit tour 1", nameMn: "Тойрог замтай ой 1", world: {"cols":9,"rows":9,"kara":{"x":3,"y":2,"dir":1},"trees":["0,0","1,0","2,0","3,0","4,0","5,0","6,0","7,0","8,0","8,1","3,1","2,1","1,1","0,1","0,2","5,2","6,2","8,2","8,3","6,3","5,3","4,3","3,3","2,3","0,3","0,4","2,4","3,4","4,4","5,4","8,4","8,5","7,5","5,5","4,5","3,5","0,5","0,6","1,6","3,6","7,6","8,6","8,7","7,7","6,7","5,7","1,7","0,7","0,8","1,8","2,8","3,8","4,8","5,8","6,8","7,8","8,8"],"leaves":["3,7"]}, expect: {"leaves":[]} },
    { name: "Forest with circuit tour 2", nameMn: "Тойрог замтай ой 2", world: {"cols":11,"rows":11,"kara":{"x":1,"y":2,"dir":0},"trees":["3,7","0,0","1,0","2,0","3,0","4,0","5,0","6,0","7,0","8,0","8,1","0,1","0,2","5,2","6,2","8,2","8,3","6,3","3,3","0,3","0,4","4,4","8,4","8,5","5,5","0,5","0,6","3,6","7,7","1,7","0,7","0,8","1,8","2,8","3,8","4,8","5,8","8,8","4,1","5,1","6,1","7,1","7,2","7,3","7,4","6,6","4,7","2,7","2,6","2,5","2,2","0,9","1,9","2,9","3,9","4,9","5,9","6,9","9,0","9,1","9,2","9,3","9,4","9,5","9,6","10,0","10,1","10,2","10,3","10,5","10,6","10,7","10,8","10,9","10,10","9,10","8,10","7,10","6,10","5,10","4,10","3,10","2,10","1,10","0,10","10,4","1,4","1,5","1,6"],"leaves":["2,3"]}, expect: {"leaves":[]} },
    { name: "Forest with circuit tour 3", nameMn: "Тойрог замтай ой 3", world: {"cols":10,"rows":11,"kara":{"x":3,"y":1,"dir":1},"trees":["1,2","3,7","0,0","1,0","2,0","3,0","4,0","5,0","6,0","7,0","8,0","8,1","0,1","0,2","5,2","6,2","8,2","8,3","6,3","3,3","0,3","0,4","4,4","8,4","8,5","5,5","0,5","0,6","1,7","0,7","0,8","1,8","3,8","4,8","5,8","8,8","4,7","2,5","0,9","1,9","9,0","9,1","9,2","9,3","9,4","9,5","9,6","9,10","8,10","7,10","6,10","5,10","4,10","3,10","2,10","1,10","0,10","1,4","1,5","1,6","1,1","1,3","4,5","4,6","5,6","5,7","6,7","6,8","8,9","9,9","9,8","9,7","8,7","8,6","7,5","5,4","5,3","4,3","4,2","3,2"],"leaves":["2,3"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Ойд хошоонгор хайх III",
      prompt: "Замууд тойрог үүсгэнэ. Замын нүд бүр яг хоёр чөлөөтэй хөрштэй. Замаар явж хошоонгорыг олж ав.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "pacman",
    level: "medium",
    title: "Eat the clover trail",
    prompt: "Eat the trail of clovers. The trail never runs beside a tree, so stop when a tree is directly in front.",
    starter: "",
    solution: "function turnAround() {\n  kara.turnLeft();\n  kara.turnLeft();\n}\n\nkara.removeLeaf();            \n\nwhile (!kara.treeFront()) {   \n  kara.move();                \n  if (!kara.onLeaf()) {       \n    turnAround();            \n    kara.move();\n    kara.turnRight();\n    kara.move();\n    if (!kara.onLeaf()) {     \n      turnAround();           \n      kara.move();\n      kara.move();\n      if (!kara.onLeaf()) {   \n        tools.showMessage (\"Tail ends not in front of a tree, but nowhere!\");\n        break;                \n      }\n    }\n  }\n  kara.removeLeaf();          \n}\n",
    endless: false,
    scenarios: [
    { name: "Cloverleaf trail 1", nameMn: "Хошоонгорын зам 1", world: {"cols":9,"rows":9,"kara":{"x":1,"y":7,"dir":1},"trees":["0,0","0,1","0,2"],"leaves":["1,1","2,1","3,1","4,1","5,1","6,1","7,1","7,2","7,3","7,4","7,5","7,6","6,6","5,6","5,5","5,4","5,3","4,3","3,3","2,3","1,3","1,4","1,5","2,5","3,5","3,6","3,7","2,7","1,7"]}, expect: {"leaves":[]} },
    { name: "Cloverleaf trail 2", nameMn: "Хошоонгорын зам 2", world: {"cols":9,"rows":9,"kara":{"x":2,"y":1,"dir":1},"trees":["0,8","0,7","0,6"],"leaves":["1,7","2,7","2,8","3,8","4,8","5,8","6,8","6,7","7,7","7,6","7,5","7,4","7,3","7,2","5,2","5,3","5,4","5,5","6,2","4,5","3,5","2,5","1,5","1,4","1,3","2,3","3,3","3,2","3,1","2,1"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Хошоонгорын мөр идэх",
      prompt: "Хошоонгорын мөрийг ид. Мөр мод дагуу явахгүй тул урд чинь мод гармагц зогс.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "followwall",
    level: "medium",
    title: "Patrol the trees",
    prompt: "Patrol around the trees forever, always keeping them on your right. This program is meant to keep going.",
    starter: "",
    solution: "while (true) {                                \n  if (kara.treeFront() && kara.treeRight()) { \n    kara.turnLeft();                          \n  }\n  else if (!kara.treeFront()) {\n    if (kara.treeRight()) {                   \n      kara.move();                            \n    }\n    else {                                    \n      kara.turnRight();                       \n      kara.move();                            \n    }\n\t}\n}\n",
    endless: true,
    scenarios: [
    { name: "Forest 1", nameMn: "Ой 1", world: {"cols":9,"rows":9,"kara":{"x":8,"y":2,"dir":2},"trees":["2,7","3,7","4,7","4,6","5,5","6,5","7,4","7,3","7,2","7,1","6,1","5,1","4,1","3,2","2,3","1,4","2,5","1,6"],"leaves":["4,2","5,2","6,2","4,4","3,4","3,3","4,3","6,3","6,4","5,4","5,3","4,5","3,5","3,6","2,6","2,4"]}, expect: null },
    { name: "Forest 2", nameMn: "Ой 2", world: {"cols":3,"rows":3,"kara":{"x":0,"y":2,"dir":0},"trees":["1,1"],"leaves":[]}, expect: null },
    { name: "Forest 3", nameMn: "Ой 3", world: {"cols":9,"rows":9,"kara":{"x":3,"y":8,"dir":3},"trees":["3,6","3,5","3,4","3,3","3,1","4,1","5,1","5,3","5,4","5,5","5,6","3,7","2,7","1,7","1,6","1,5","1,4","1,3","1,2","1,1","4,3","2,1","6,1","7,1","7,2","7,3","7,4","7,5","7,6","7,7","6,7","5,7"],"leaves":["3,2","4,2","5,2","2,6","2,5","2,4","2,3","2,2","6,2","6,3","6,4","6,5","6,6"]}, expect: null }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: null,
    success: "This one keeps going. Press Stop when you have seen enough.",
    fail: "",
    i18n: { mn: {
      title: "Модыг манах",
      prompt: "Модыг баруун гартаа байлгасаар эргэлдэн мана. Энэ програм зогсохгүйгээр үргэлжилнэ.",
      success: "Энэ програм зогсолтгүй ажиллана. Хангалттай харсан бол Зогсоох дээр дар.",
      fail: "",
    } },
  },
  {
    id: "slalom",
    level: "medium",
    title: "Slalom",
    prompt: "Ski the slalom forever, back and forth. Kara starts with a left turn to make. The course can be any length, horizontal or vertical.",
    starter: "",
    solution: "function quarterTurnLeft() {\n  kara.move();\n  kara.turnLeft();\n  kara.move();\n}\n\nfunction quarterTurnRight() {\n  kara.move();\n  kara.turnRight();\n  kara.move();\n}\n\nwhile (true) {\n  while (kara.treeLeft() && !kara.treeRight()) {\n    quarterTurnLeft();\n  }\n  quarterTurnRight();\n  while (!kara.treeLeft() && kara.treeRight()) {\n    quarterTurnRight();\n  }\n  quarterTurnLeft();\n}\n",
    endless: true,
    scenarios: [
    { name: "Slalom 1", nameMn: "Слалом 1", world: {"cols":9,"rows":3,"kara":{"x":0,"y":1,"dir":2},"trees":["1,1","3,1","5,1","7,1"],"leaves":[]}, expect: null },
    { name: "Slalom 2", nameMn: "Слалом 2", world: {"cols":3,"rows":9,"kara":{"x":1,"y":0,"dir":3},"trees":["1,1","1,3","1,5","1,7"],"leaves":[]}, expect: null },
    { name: "Slalom 3", nameMn: "Слалом 3", world: {"cols":3,"rows":3,"kara":{"x":0,"y":1,"dir":2},"trees":["1,1"],"leaves":[]}, expect: null }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: null,
    success: "This one keeps going. Press Stop when you have seen enough.",
    fail: "",
    i18n: { mn: {
      title: "Слалом",
      prompt: "Модон дундуур нааш цааш ээлжлэн слалом хий. Кара эхлээд зүүн тийш эргэнэ. Замын урт, хэвтээ эсвэл босоо байх нь хамаагүй.",
      success: "Энэ програм зогсолтгүй ажиллана. Хангалттай харсан бол Зогсоох дээр дар.",
      fail: "",
    } },
  },
  {
    id: "invertimage",
    level: "medium",
    title: "Invert the picture",
    prompt: "Inside the rectangle of trees, invert the picture: pick up a clover where there is one, and put one down where there is none. Kara starts at the upper left, facing right.",
    starter: "",
    solution: "function invert() {\n  if (kara.onLeaf()) {\n    kara.removeLeaf();\n  }\n  else {\n    kara.putLeaf();\n  }\n} \n\nfunction walk() {\n  invert();\n  while (!kara.treeFront()) {\n    kara.move();\n    invert();\n  }\n} \n\nfunction left2right() {\n  walk();\n  if (!kara.treeRight()) {\n    kara.turnRight();\n    kara.move();\n    kara.turnRight();\n  }\n}\n\nfunction right2left() {\n  walk();\n  if (!kara.treeLeft()) {\n    kara.turnLeft();\n    kara.move();\n    kara.turnLeft();\n  }\n}\n\n\nvar walkingLeft2Right = true;\n\nwhile (!( kara.treeFront() && \n          (kara.treeLeft() || kara.treeRight()) )) {\n  if (walkingLeft2Right) {\n    left2right();\n  }\n  else {\n    right2left();\n  }\n  walkingLeft2Right = !walkingLeft2Right;\n}\n",
    endless: false,
    scenarios: [
    { name: "Image 1", nameMn: "Зураг 1", world: {"cols":9,"rows":9,"kara":{"x":1,"y":1,"dir":1},"trees":["0,0","1,0","2,0","8,0","6,0","5,0","3,0","4,0","7,0","8,1","8,2","8,3","8,4","8,5","8,6","8,7","8,8","7,8","6,8","5,8","4,8","3,8","2,8","0,8","1,8","0,7","0,6","0,5","0,4","0,3","0,2","0,1"],"leaves":["1,1","2,1","3,1","5,1","6,1","7,1","7,2","1,2","1,3","4,3","7,3","5,4","4,4","3,4","1,5","4,5","7,5","7,6","1,6","1,7","2,7","3,7","5,7","6,7","7,7"]}, expect: {"leaves":["1,4","2,2","2,3","2,4","2,5","2,6","3,2","3,3","3,5","3,6","4,1","4,2","4,6","4,7","5,2","5,3","5,5","5,6","6,2","6,3","6,4","6,5","6,6","7,4"]} },
    { name: "Image 2", nameMn: "Зураг 2", world: {"cols":3,"rows":3,"kara":{"x":1,"y":1,"dir":1},"trees":["2,1","1,2","0,0","1,0","2,0","0,2","0,1","2,2"],"leaves":["1,1"]}, expect: {"leaves":["1,1"],"kara":{"x":1,"y":1}} },
    { name: "Image 3", nameMn: "Зураг 3", world: {"cols":5,"rows":5,"kara":{"x":1,"y":1,"dir":1},"trees":["4,3","4,4","3,4","0,0","1,0","2,0","3,0","4,0","0,4","0,3","0,2","0,1","1,4","2,4","4,1","4,2"],"leaves":[]}, expect: {"leaves":["1,1","1,2","1,3","2,1","2,2","2,3","3,1","3,2","3,3"]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Зургийг эргүүлэх",
      prompt: "Модон хүрээний дотор зургийг эргүүл: хошоонгор байгааг ав, байхгүйд тавь. Кара зүүн дээд буланд, баруун тийш харсан зогсоно.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "spiral",
    level: "medium",
    title: "Draw a spiral",
    prompt: "Draw a clover spiral. From the inside outward, each edge is one step longer than the edge before it.",
    starter: "",
    solution: "function walk (distance) {\n  for (i = 0; i < distance; i++) {\n    kara.putLeaf();\n    kara.move();\n  }\n}\n\nvar MAX_LENGTH = 20;\nvar d = 1;\n\nwhile (d < MAX_LENGTH) {\n  walk (d);\n  kara.turnRight();\n  d ++;\n}\n",
    endless: false,
    scenarios: [
    { name: "Empty world (22x22)", nameMn: "Хоосон ертөнц (22x22)", world: {"cols":22,"rows":22,"kara":{"x":10,"y":9,"dir":1},"trees":[],"leaves":[]}, expect: {"leaves":["1,19","10,1","10,11","10,13","10,15","10,17","10,19","10,3","10,5","10,7","10,9","11,1","11,10","11,11","11,13","11,15","11,17","11,19","11,3","11,5","11,7","11,9","12,1","12,13","12,15","12,17","12,19","12,3","12,5","12,7","13,1","13,10","13,11","13,12","13,13","13,15","13,17","13,19","13,3","13,5","13,7","13,8","13,9","14,1","14,15","14,17","14,19","14,3","14,5","15,1","15,10","15,11","15,12","15,13","15,14","15,15","15,17","15,19","15,3","15,5","15,6","15,7","15,8","15,9","16,1","16,17","16,19","16,3","17,1","17,10","17,11","17,12","17,13","17,14","17,15","17,16","17,17","17,19","17,3","17,4","17,5","17,6","17,7","17,8","17,9","18,1","18,19","19,1","19,10","19,11","19,12","19,13","19,14","19,15","19,16","19,17","19,18","19,19","19,2","19,3","19,4","19,5","19,6","19,7","19,8","19,9","2,1","2,10","2,11","2,12","2,13","2,14","2,15","2,16","2,17","2,19","2,2","2,3","2,4","2,5","2,6","2,7","2,8","2,9","3,1","3,17","3,19","4,1","4,10","4,11","4,12","4,13","4,14","4,15","4,17","4,19","4,3","4,4","4,5","4,6","4,7","4,8","4,9","5,1","5,15","5,17","5,19","5,3","6,1","6,10","6,11","6,12","6,13","6,15","6,17","6,19","6,3","6,5","6,6","6,7","6,8","6,9","7,1","7,13","7,15","7,17","7,19","7,3","7,5","8,1","8,10","8,11","8,13","8,15","8,17","8,19","8,3","8,5","8,7","8,8","8,9","9,1","9,11","9,13","9,15","9,17","9,19","9,3","9,5","9,7"]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Спираль зурах",
      prompt: "Хошоонгороор спираль зур. Дотор талаасаа гадагш ирэх тусам ирмэг бүр өмнөхөөсөө нэг алхам урт.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "filltriangle",
    level: "medium",
    title: "Draw a triangle",
    prompt: "Draw a filled triangle of clovers.",
    starter: "",
    solution: "function paintRow (length) {\n  for (i = 0; i < length; i++) {\n    kara.putLeaf();\n    kara.move();\n  }\n}\n\nfunction gotoNextRow (left2right) {\n  if (left2right) {\n    kara.turnRight();\n    kara.move();\n    kara.turnRight();\n  }\n  else {\n    kara.turnLeft();\n    kara.move();\n    kara.turnLeft();\n  }\n}\n\nHEIGHT = 5;\ncurrentWidth = 1;\nleft2right = true;\n\nfor (y = 0; y < HEIGHT-1; y++) {\n  paintRow (currentWidth);\n  gotoNextRow (left2right);\n  left2right = !left2right;\n  currentWidth = currentWidth + 2;\n}\npaintRow (currentWidth);\n",
    endless: false,
    scenarios: [
    { name: "Empty world (22x22)", nameMn: "Хоосон ертөнц (22x22)", world: {"cols":22,"rows":22,"kara":{"x":10,"y":9,"dir":1},"trees":[],"leaves":[]}, expect: {"leaves":["10,10","10,11","10,12","10,13","10,9","11,10","11,11","11,12","11,13","12,11","12,12","12,13","13,12","13,13","14,13","6,13","7,12","7,13","8,11","8,12","8,13","9,10","9,11","9,12","9,13"]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Гурвалжин зурах",
      prompt: "Хошоонгороор дүүргэсэн гурвалжин зур.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "levellab",
    level: "hard",
    title: "The maze",
    prompt: "Every row of trees except the bottom has exactly one gap leading up. Climb through the gaps, find the clover, and pick it up. Kara starts facing right.",
    starter: "",
    solution: "var ignoriereLochLinks = false;\nvar ignoriereLochRechts= true;\n\nwhile (!kara.onLeaf()) {\n  while ((ignoriereLochLinks || kara.treeLeft()) &&\n         (ignoriereLochRechts || kara.treeRight())) {\n    if (!kara.treeFront()) {\n      kara.move();\n    }\n    else {\n      ignoriereLochLinks = !ignoriereLochLinks;\n      ignoriereLochRechts= !ignoriereLochRechts;\n      kara.turnLeft();\n      kara.turnLeft();\n    }\n  }\n  if (!ignoriereLochLinks && !kara.treeLeft()) {\n    ignoriereLochLinks = true;\n    ignoriereLochRechts= false;\n    kara.turnLeft();\n    kara.move();\n    kara.move();\n    kara.turnLeft();\n  }\n  else {\n    ignoriereLochLinks = false;\n    ignoriereLochRechts= true;\n    kara.turnRight();\n    kara.move();\n    kara.move();\n    kara.turnRight();\n  }\n}\nkara.removeLeaf();\n",
    endless: false,
    scenarios: [
    { name: "Maze 1", nameMn: "Төөрдөг байшин 1", world: {"cols":9,"rows":8,"kara":{"x":2,"y":6,"dir":1},"trees":["0,7","1,7","2,7","3,7","4,7","5,7","6,7","7,7","8,7","8,6","8,5","7,5","6,5","5,5","8,4","8,3","8,2","7,3","6,3","5,3","4,3","3,3","2,3","0,6","0,5","0,4","0,3","0,2","0,1","1,1","2,1","3,1","5,1","6,1","7,1","8,1","1,5","2,5","3,5"],"leaves":["4,0"]}, expect: {"leaves":[]} },
    { name: "Maze 2", nameMn: "Төөрдөг байшин 2", world: {"cols":9,"rows":4,"kara":{"x":1,"y":2,"dir":1},"trees":["8,3","8,2","7,3","6,3","5,3","4,3","3,3","2,3","0,3","0,2","0,1","1,1","2,1","3,1","5,1","6,1","8,1","1,3","4,1"],"leaves":["7,0"]}, expect: {"leaves":[]} },
    { name: "Maze 3", nameMn: "Төөрдөг байшин 3", world: {"cols":8,"rows":8,"kara":{"x":6,"y":6,"dir":1},"trees":["7,3","6,3","5,3","4,3","3,3","2,3","0,3","0,2","0,1","2,1","3,1","5,1","6,1","7,1","4,1","0,4","0,5","0,6","0,7","2,5","3,5","4,5","5,5","6,5","7,5","2,7","3,7","4,7","5,7","6,7","7,7","7,6","1,7","7,2","7,4"],"leaves":["1,0"]}, expect: {"leaves":[]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Төөрдөг байшин",
      prompt: "Хамгийн доод эгнээнээс бусад модон эгнээ бүр дээш гарах яг нэг завсартай. Завсараар өгсөж хошоонгорыг олж ав. Кара баруун тийш харсан эхэлнэ.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "gameoflife",
    level: "hard",
    title: "Game of Life",
    prompt: "Run Conway's Game of Life on the clovers, forever. An empty square is born with exactly 3 clover neighbours, a clover stays with 2 or 3, and every other square dies. Read and write squares with world.isLeaf(x, y) and world.setLeaf(x, y, true), then call tools.checkState() to show the generation.",
    starter: "",
    solution: "function countNeighborsIncl (cells, y, x) {\n  count = 0;\n  for (i = y-1; i <= y+1; i++) {\n    for (j= x-1; j <= x+1; j++) {\n      if (cells[i][j]) {\n        count++;\n      }\n    }\n  }\n  return count;\n}\n\nfunction newCellValue (cells, y, x) {\n  neighbors = countNeighborsIncl (cells, y, x);\n  if (cells[y][x]) {\n    neighbors = neighbors-1; // current cell does not count\n    return (neighbors == 2) || (neighbors == 3);\n  }\n  else {\n    return (neighbors == 3);\n  }\n}\n\nSIZE_X = world.getSizeX();\nSIZE_Y = world.getSizeY();\n\n// use the following code to initialize the \n// world with random pattern\n/*\nfor (y = 1; y < SIZE_Y-1; y++) {\n  for (x = 1; x < SIZE_X-1; x++) {\n    r = tools.random(1);\n    world.setLeaf (x, y, r == 1);\n  }\n}\ntools.checkState();\n*/\n\ncells    = Array();\nnewCells = Array();\n\ncells[0] = Array();\nnewCells[0] = Array();\n\nfor (y = 1; y < SIZE_Y-1; y++) {\n  cells[y] = Array();\n  newCells[y] = Array();\n  for (x = 1; x < SIZE_X-1; x++) {\n    cells[y][x] = world.isLeaf (x, y);\n  }\n}\n\ncells[SIZE_Y-1] = Array();\nnewCells[SIZE_Y-1] = Array();\n\nwhile (true) {\n  for (y = 1; y < SIZE_Y-1; y++) {\n    for (x = 1; x < SIZE_X-1; x++) {\n      newCells[y][x] = newCellValue (cells, y, x);\n    }\n  }\n\n  for (y = 1; y < SIZE_Y-1; y++) {\n    for (x = 1; x < SIZE_X-1; x++) {\n      cells[y][x] = newCells[y][x];\n      world.setLeaf (x, y, cells[y][x]);\n    }\n  }\n  tools.checkState();\n}\n",
    endless: true,
    scenarios: [
    { name: "Pattern 1", nameMn: "Хээ 1", world: {"cols":12,"rows":12,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["4,6","5,6","6,6","5,5"]}, expect: null },
    { name: "Pattern 2", nameMn: "Хээ 2", world: {"cols":12,"rows":12,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["3,6","3,7","4,7","5,7","6,7","6,6"]}, expect: null },
    { name: "Pattern 3", nameMn: "Хээ 3", world: {"cols":50,"rows":12,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["3,6","4,6","5,6","6,6","3,7","4,7","5,7","6,7","7,7","8,7","8,6","9,6","7,5","8,5","4,8","5,8","6,8","7,8"]}, expect: null }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: null,
    success: "This one keeps going. Press Stop when you have seen enough.",
    fail: "",
    i18n: { mn: {
      title: "Амьдралын тоглоом",
      prompt: "Хошоонгор дээр Конвейн Амьдралын тоглоомыг зогсолтгүй ажиллуул. Хоосон нүд яг 3 хөрштэй бол төрнө, хошоонгор 2 эсвэл 3 хөрштэй бол үлдэнэ, бусад нь алга болно. world.isLeaf(x, y) болон world.setLeaf(x, y, true) ашиглаад, үеийг харуулахдаа tools.checkState() дууд.",
      success: "Энэ програм зогсолтгүй ажиллана. Хангалттай харсан бол Зогсоох дээр дар.",
      fail: "",
    } },
  },
  {
    id: "bubblesort",
    level: "hard",
    title: "Sort the rows",
    prompt: "Each row holds a run of clovers. Sort the rows from shortest to longest with bubble sort. world.isLeaf(x, y) reads a square and world.setLeaf(x, y, true) writes one. Call tools.checkState() after each swap.",
    starter: "",
    solution: "function getNumber(y) {\n  var length = 0;\n  for (x = 0; x < world.getSizeX(); x++) {\n    if (world.isLeaf (x, y)) {\n      length++;\n    }\n  }\n  return length;\n}\n\n\nfunction showNumbers (numbers) {\n  for (y = 0; y < world.getSizeY(); y++) {\n    for (x = 0; x < world.getSizeX(); x++) {\n      world.setLeaf (x, y, (x < numbers[y]));\n    }\n  }\n  tools.checkState();\n}\n\n\nfunction permutateNumbers (numbers) {\n  for (y = 0; y < world.getSizeY(); y++) {\n    numbers[y] = y;\n  }\n  for (i = 0; i < world.getSizeY()*10; i++) {\n    u = tools.random (numbers.length-1);\n    v = tools.random (numbers.length-1);\n    swap (numbers, u, v);\n  }\n}\n\n\nfunction swap (numbers, index1, index2) {\n  temp            = numbers[index1];\n  numbers[index1] = numbers[index2];\n  numbers[index2] = temp;\n}\n\n\nnumbers = Array();\nnumbersSorted = false;\n\n// In the case there is a bar diagram of leaves in the world: \nfor (y = 0; y < world.getSizeY(); y++) {\n  numbers[y] = getNumber(y);\n}\n\n// otherwise, you can create one: \n// permutateNumbers(numbers);\n\nwhile (!numbersSorted) {\n  numbersSorted = true;\n  for (i = 0; i < numbers.length-1; i++) {\n    if (numbers[i] > numbers[i+1]) {\n      swap (numbers, i, i+1);\n      numbersSorted = false;\n      showNumbers (numbers);\n    }\n  }\n}\n",
    endless: false,
    scenarios: [
    { name: "Rows 1", nameMn: "Мөр 1", world: {"cols":9,"rows":9,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["1,2","1,1","2,1","3,1","4,1","5,1","2,2","3,2","1,3","2,3","3,3","4,3","5,3","6,3","1,4","2,4","3,4","4,4","5,4","7,4","6,4","1,5","2,5","3,5","4,5","1,6","2,6","3,6","4,6","5,6","1,7","2,7","0,0","0,1","0,2","0,3","0,4","0,5","0,6","0,7","0,8","1,0","2,0","3,0","4,0","5,0","6,0","7,0","8,0"]}, expect: {"leaves":["0,0","0,1","0,2","0,3","0,4","0,5","0,6","0,7","0,8","1,1","1,2","1,3","1,4","1,5","1,6","1,7","1,8","2,1","2,2","2,3","2,4","2,5","2,6","2,7","2,8","3,2","3,3","3,4","3,5","3,6","3,7","3,8","4,3","4,4","4,5","4,6","4,7","4,8","5,4","5,5","5,6","5,7","5,8","6,6","6,7","6,8","7,7","7,8","8,8"]} },
    { name: "Rows 2", nameMn: "Мөр 2", world: {"cols":6,"rows":9,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["1,2","1,1","2,1","3,1","4,1","2,2","3,2","1,3","2,3","3,3","1,4","1,5","2,5","1,6","2,6","3,6","4,2","0,0","0,1","0,2","0,3","0,4","0,5","0,6","0,7","1,7","2,7","3,7","4,7","5,7"]}, expect: {"leaves":["0,1","0,2","0,3","0,4","0,5","0,6","0,7","0,8","1,2","1,3","1,4","1,5","1,6","1,7","1,8","2,3","2,4","2,5","2,6","2,7","2,8","3,4","3,5","3,6","3,7","3,8","4,6","4,7","4,8","5,8"]} },
    { name: "Rows 3", nameMn: "Мөр 3", world: {"cols":9,"rows":4,"kara":{"x":0,"y":0,"dir":1},"trees":[],"leaves":["1,2","1,1","2,1","3,1","4,1","5,1","2,2","3,2","6,1","0,3","1,3","2,3","3,3","4,3","5,3","6,3","7,3","8,3","0,2","0,1","0,0","1,0","2,0","3,0"]}, expect: {"leaves":["0,0","0,1","0,2","0,3","1,0","1,1","1,2","1,3","2,0","2,1","2,2","2,3","3,0","3,1","3,2","3,3","4,2","4,3","5,2","5,3","6,2","6,3","7,3","8,3"]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Эгнээг эрэмбэлэх",
      prompt: "Эгнээ бүр хошоонгорын цувралтай. Бөмбөлгөн эрэмбэлэлтээр богиноос урт руу эрэмбэл. world.isLeaf(x, y) уншиж, world.setLeaf(x, y, true) бичнэ. Солилт бүрийн дараа tools.checkState() дууд.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "mandelbrot",
    level: "hard",
    title: "Mandelbrot set",
    prompt: "Draw the Mandelbrot set. For each square, repeat z = z² + c up to 100 times. Put a clover where it stays inside the circle of radius 2. world.getSizeX() and world.getSizeY() give the width and height. This world is 200 by 200.",
    starter: "",
    solution: "function test (x, y) {\n  tmpX = 0, tmpY = 0;\n  i = 0;\n\n  do {\n    i++;\n    tmp2X = tmpX*tmpX - tmpY*tmpY + x;\n    tmp2Y = 2*tmpX*tmpY + y;\n    tmpX = tmp2X;\n    tmpY = tmp2Y;\n  } while (((tmpX*tmpX + tmpY*tmpY) <= 4) && (i < ITERATIONS));\n\n  return  i;\n}\n\nfunction calculateMandelX (col) {\n  return X_MIN + col * (X_MAX-X_MIN) / KARA_WIDTH;\n}\n\nfunction calculateMandelY (row) {\n  return Y_MIN + row * (Y_MAX-Y_MIN) / KARA_HEIGHT;\n}\n\nITERATIONS = 100;\n\nX_MIN = -2;\nX_MAX = 1.4;\nY_MIN = -2;\nY_MAX = 1.4;\n\nKARA_WIDTH = world.getSizeX();\nKARA_HEIGHT= world.getSizeY();\n\nworld.clearAll();\n\nfor (row = 0; row < KARA_HEIGHT; row++) {\n  for (col = 0; col < KARA_WIDTH; col++) {\n    x = calculateMandelX(col);\n    y = calculateMandelY(row);\n\n    i = test(x, y);\n    if (i == ITERATIONS) {\n      world.setLeaf(col, row, true);\n      tools.checkState();\n    }\n  }\n}\n",
    endless: false,
    scenarios: [
    { name: "Empty world (200x200)", nameMn: "Хоосон ертөнц (200x200)", world: {"cols":200,"rows":200,"kara":{"x":10,"y":9,"dir":1},"trees":[],"leaves":[]}, expect: {"leaves":["100,100","100,101","100,102","100,103","100,104","100,105","100,106","100,107","100,108","100,109","100,110","100,111","100,112","100,113","100,114","100,115","100,116","100,117","100,118","100,119","100,120","100,121","100,122","100,123","100,124","100,125","100,126","100,127","100,128","100,129","100,130","100,131","100,132","100,133","100,134","100,135","100,136","100,137","100,138","100,139","100,140","100,141","100,142","100,143","100,144","100,145","100,146","100,147","100,148","100,149","100,150","100,151","100,152","100,153","100,154","100,155","100,80","100,81","100,82","100,83","100,84","100,85","100,86","100,87","100,88","100,89","100,90","100,91","100,92","100,93","100,94","100,95","100,96","100,97","100,98","100,99","101,100","101,101","101,102","101,103","101,104","101,105","101,106","101,107","101,108","101,109","101,110","101,111","101,112","101,113","101,114","101,115","101,116","101,117","101,118","101,119","101,120","101,121","101,122","101,123","101,124","101,125","101,126","101,127","101,128","101,129","101,130","101,131","101,132","101,133","101,134","101,135","101,136","101,137","101,138","101,139","101,140","101,141","101,142","101,143","101,144","101,145","101,146","101,147","101,148","101,149","101,150","101,151","101,152","101,153","101,154","101,155","101,80","101,81","101,82","101,83","101,84","101,85","101,86","101,87","101,88","101,89","101,90","101,91","101,92","101,93","101,94","101,95","101,96","101,97","101,98","101,99","102,100","102,101","102,102","102,103","102,104","102,105","102,106","102,107","102,108","102,109","102,110","102,111","102,112","102,113","102,114","102,115","102,116","102,117","102,118","102,119","102,120","102,121","102,122","102,123","102,124","102,125","102,126","102,127","102,128","102,129","102,130","102,131","102,132","102,133","102,134","102,135","102,136","102,137","102,138","102,139","102,140","102,141","102,142","102,143","102,144","102,145","102,146","102,147","102,148","102,149","102,150","102,151","102,152","102,153","102,154","102,155","102,81","102,82","102,83","102,84","102,85","102,86","102,87","102,88","102,89","102,90","102,91","102,92","102,93","102,94","102,95","102,96","102,97","102,98","102,99","103,100","103,101","103,102","103,103","103,104","103,105","103,106","103,107","103,108","103,109","103,110","103,111","103,112","103,113","103,114","103,115","103,116","103,117","103,118","103,119","103,120","103,121","103,122","103,123","103,124","103,125","103,126","103,127","103,128","103,129","103,130","103,131","103,132","103,133","103,134","103,135","103,136","103,137","103,138","103,139","103,140","103,141","103,142","103,143","103,144","103,145","103,146","103,147","103,148","103,149","103,150","103,151","103,152","103,153","103,154","103,155","103,81","103,82","103,83","103,84","103,85","103,86","103,87","103,88","103,89","103,90","103,91","103,92","103,93","103,94","103,95","103,96","103,97","103,98","103,99","104,100","104,101","104,102","104,103","104,104","104,105","104,106","104,107","104,108","104,109","104,110","104,111","104,112","104,113","104,114","104,115","104,116","104,117","104,118","104,119","104,120","104,121","104,122","104,123","104,124","104,125","104,126","104,127","104,128","104,129","104,130","104,131","104,132","104,133","104,134","104,135","104,136","104,137","104,138","104,139","104,140","104,141","104,142","104,143","104,144","104,145","104,146","104,147","104,148","104,149","104,150","104,151","104,152","104,153","104,154","104,155","104,156","104,73","104,80","104,81","104,82","104,83","104,84","104,85","104,86","104,87","104,88","104,89","104,90","104,91","104,92","104,93","104,94","104,95","104,96","104,97","104,98","104,99","105,100","105,101","105,102","105,103","105,104","105,105","105,106","105,107","105,108","105,109","105,110","105,111","105,112","105,113","105,114","105,115","105,116","105,117","105,118","105,119","105,120","105,121","105,122","105,123","105,124","105,125","105,126","105,127","105,128","105,129","105,130","105,131","105,132","105,133","105,134","105,135","105,136","105,137","105,138","105,139","105,140","105,141","105,142","105,143","105,144","105,145","105,146","105,147","105,148","105,149","105,150","105,151","105,152","105,153","105,154","105,155","105,156","105,160","105,161","105,162","105,163","105,165","105,70","105,71","105,73","105,74","105,75","105,76","105,80","105,81","105,82","105,83","105,84","105,85","105,86","105,87","105,88","105,89","105,90","105,91","105,92","105,93","105,94","105,95","105,96","105,97","105,98","105,99","106,100","106,101","106,102","106,103","106,104","106,105","106,106","106,107","106,108","106,109","106,110","106,111","106,112","106,113","106,114","106,115","106,116","106,117","106,118","106,119","106,120","106,121","106,122","106,123","106,124","106,125","106,126","106,127","106,128","106,129","106,130","106,131","106,132","106,133","106,134","106,135","106,136","106,137","106,138","106,139","106,140","106,141","106,142","106,143","106,144","106,145","106,146","106,147","106,148","106,149","106,150","106,151","106,152","106,153","106,154","106,155","106,158","106,159","106,160","106,161","106,162","106,163","106,164","106,71","106,72","106,73","106,74","106,75","106,76","106,77","106,80","106,81","106,82","106,83","106,84","106,85","106,86","106,87","106,88","106,89","106,90","106,91","106,92","106,93","106,94","106,95","106,96","106,97","106,98","106,99","107,100","107,101","107,102","107,103","107,104","107,105","107,106","107,107","107,108","107,109","107,110","107,111","107,112","107,113","107,114","107,115","107,116","107,117","107,118","107,119","107,120","107,121","107,122","107,123","107,124","107,125","107,126","107,127","107,128","107,129","107,130","107,131","107,132","107,133","107,134","107,135","107,136","107,137","107,138","107,139","107,140","107,141","107,142","107,143","107,144","107,145","107,146","107,147","107,148","107,149","107,150","107,151","107,152","107,153","107,154","107,155","107,157","107,158","107,159","107,160","107,161","107,162","107,163","107,164","107,165","107,166","107,70","107,71","107,72","107,73","107,74","107,75","107,76","107,77","107,78","107,80","107,81","107,82","107,83","107,84","107,85","107,86","107,87","107,88","107,89","107,90","107,91","107,92","107,93","107,94","107,95","107,96","107,97","107,98","107,99","108,100","108,101","108,102","108,103","108,104","108,105","108,106","108,107","108,108","108,109","108,110","108,111","108,112","108,113","108,114","108,115","108,116","108,117","108,118","108,119","108,120","108,121","108,122","108,123","108,124","108,125","108,126","108,127","108,128","108,129","108,130","108,131","108,132","108,133","108,134","108,135","108,136","108,137","108,138","108,139","108,140","108,141","108,142","108,143","108,144","108,145","108,146","108,147","108,148","108,149","108,150","108,151","108,152","108,153","108,154","108,155","108,157","108,158","108,159","108,160","108,161","108,162","108,163","108,164","108,165","108,166","108,69","108,70","108,71","108,72","108,73","108,74","108,75","108,76","108,77","108,78","108,79","108,80","108,81","108,82","108,83","108,84","108,85","108,86","108,87","108,88","108,89","108,90","108,91","108,92","108,93","108,94","108,95","108,96","108,97","108,98","108,99","109,100","109,101","109,102","109,103","109,104","109,105","109,106","109,107","109,108","109,109","109,110","109,111","109,112","109,113","109,114","109,115","109,116","109,117","109,118","109,119","109,120","109,121","109,122","109,123","109,124","109,125","109,126","109,127","109,128","109,129","109,130","109,131","109,132","109,133","109,134","109,135","109,136","109,137","109,138","109,139","109,140","109,141","109,142","109,143","109,144","109,145","109,146","109,147","109,148","109,149","109,150","109,151","109,152","109,153","109,154","109,155","109,156","109,157","109,158","109,159","109,160","109,161","109,162","109,163","109,164","109,165","109,166","109,69","109,70","109,71","109,72","109,73","109,74","109,75","109,76","109,77","109,78","109,79","109,80","109,81","109,82","109,83","109,84","109,85","109,86","109,87","109,88","109,89","109,90","109,91","109,92","109,93","109,94","109,95","109,96","109,97","109,98","109,99","110,100","110,101","110,102","110,103","110,104","110,105","110,106","110,107","110,108","110,109","110,110","110,111","110,112","110,113","110,114","110,115","110,116","110,117","110,118","110,119","110,120","110,121","110,122","110,123","110,124","110,125","110,126","110,127","110,128","110,129","110,130","110,131","110,132","110,133","110,134","110,135","110,136","110,137","110,138","110,139","110,140","110,141","110,142","110,143","110,144","110,145","110,146","110,147","110,148","110,149","110,150","110,151","110,152","110,153","110,154","110,155","110,156","110,157","110,158","110,159","110,160","110,161","110,162","110,163","110,164","110,165","110,166","110,167","110,168","110,169","110,67","110,68","110,69","110,70","110,71","110,72","110,73","110,74","110,75","110,76","110,77","110,78","110,79","110,80","110,81","110,82","110,83","110,84","110,85","110,86","110,87","110,88","110,89","110,90","110,91","110,92","110,93","110,94","110,95","110,96","110,97","110,98","110,99","111,100","111,101","111,102","111,103","111,104","111,105","111,106","111,107","111,108","111,109","111,110","111,111","111,112","111,113","111,114","111,115","111,116","111,117","111,118","111,119","111,120","111,121","111,122","111,123","111,124","111,125","111,126","111,127","111,128","111,129","111,130","111,131","111,132","111,133","111,134","111,135","111,136","111,137","111,138","111,139","111,140","111,141","111,142","111,143","111,144","111,145","111,146","111,147","111,148","111,149","111,150","111,151","111,152","111,153","111,154","111,155","111,156","111,157","111,158","111,159","111,160","111,161","111,162","111,163","111,164","111,165","111,166","111,167","111,168","111,169","111,170","111,66","111,67","111,68","111,69","111,70","111,71","111,72","111,73","111,74","111,75","111,76","111,77","111,78","111,79","111,80","111,81","111,82","111,83","111,84","111,85","111,86","111,87","111,88","111,89","111,90","111,91","111,92","111,93","111,94","111,95","111,96","111,97","111,98","111,99","112,100","112,101","112,102","112,103","112,104","112,105","112,106","112,107","112,108","112,109","112,110","112,111","112,112","112,113","112,114","112,115","112,116","112,117","112,118","112,119","112,120","112,121","112,122","112,123","112,124","112,125","112,126","112,127","112,128","112,129","112,130","112,131","112,132","112,133","112,134","112,135","112,136","112,137","112,138","112,139","112,140","112,141","112,142","112,143","112,144","112,145","112,146","112,147","112,148","112,149","112,150","112,151","112,152","112,153","112,154","112,155","112,157","112,158","112,159","112,160","112,161","112,162","112,163","112,164","112,165","112,166","112,168","112,169","112,67","112,68","112,69","112,70","112,71","112,72","112,73","112,74","112,75","112,76","112,77","112,78","112,79","112,80","112,81","112,82","112,83","112,84","112,85","112,86","112,87","112,88","112,89","112,90","112,91","112,92","112,93","112,94","112,95","112,96","112,97","112,98","112,99","113,100","113,101","113,102","113,103","113,104","113,105","113,106","113,107","113,108","113,109","113,110","113,111","113,112","113,113","113,114","113,115","113,116","113,117","113,118","113,119","113,120","113,121","113,122","113,123","113,124","113,125","113,126","113,127","113,128","113,129","113,130","113,131","113,132","113,133","113,134","113,135","113,136","113,137","113,138","113,139","113,140","113,141","113,142","113,143","113,144","113,145","113,146","113,147","113,148","113,149","113,150","113,151","113,152","113,153","113,154","113,155","113,157","113,158","113,159","113,160","113,161","113,162","113,163","113,164","113,165","113,166","113,69","113,70","113,71","113,72","113,73","113,74","113,75","113,76","113,77","113,78","113,80","113,81","113,82","113,83","113,84","113,85","113,86","113,87","113,88","113,89","113,90","113,91","113,92","113,93","113,94","113,95","113,96","113,97","113,98","113,99","114,100","114,101","114,102","114,103","114,104","114,105","114,106","114,107","114,108","114,109","114,110","114,111","114,112","114,113","114,114","114,115","114,116","114,117","114,118","114,119","114,120","114,121","114,122","114,123","114,124","114,125","114,126","114,127","114,128","114,129","114,130","114,131","114,132","114,133","114,134","114,135","114,136","114,137","114,138","114,139","114,140","114,141","114,142","114,143","114,144","114,145","114,146","114,147","114,148","114,149","114,150","114,151","114,152","114,153","114,154","114,155","114,156","114,157","114,158","114,159","114,160","114,161","114,162","114,163","114,164","114,165","114,166","114,69","114,70","114,71","114,72","114,73","114,74","114,75","114,76","114,77","114,78","114,80","114,81","114,82","114,83","114,84","114,85","114,86","114,87","114,88","114,89","114,90","114,91","114,92","114,93","114,94","114,95","114,96","114,97","114,98","114,99","115,100","115,101","115,102","115,103","115,104","115,105","115,106","115,107","115,108","115,109","115,110","115,111","115,112","115,113","115,114","115,115","115,116","115,117","115,118","115,119","115,120","115,121","115,122","115,123","115,124","115,125","115,126","115,127","115,128","115,129","115,130","115,131","115,132","115,133","115,134","115,135","115,136","115,137","115,138","115,139","115,140","115,141","115,142","115,143","115,144","115,145","115,146","115,147","115,148","115,149","115,150","115,151","115,152","115,153","115,154","115,155","115,156","115,159","115,160","115,161","115,162","115,163","115,164","115,165","115,71","115,72","115,73","115,74","115,75","115,76","115,77","115,80","115,81","115,82","115,83","115,84","115,85","115,86","115,87","115,88","115,89","115,90","115,91","115,92","115,93","115,94","115,95","115,96","115,97","115,98","115,99","116,100","116,101","116,102","116,103","116,104","116,105","116,106","116,107","116,108","116,109","116,110","116,111","116,112","116,113","116,114","116,115","116,116","116,117","116,118","116,119","116,120","116,121","116,122","116,123","116,124","116,125","116,126","116,127","116,128","116,129","116,130","116,131","116,132","116,133","116,134","116,135","116,136","116,137","116,138","116,139","116,140","116,141","116,142","116,143","116,144","116,145","116,146","116,147","116,148","116,149","116,150","116,151","116,152","116,153","116,154","116,155","116,161","116,162","116,164","116,71","116,73","116,74","116,75","116,76","116,80","116,81","116,82","116,83","116,84","116,85","116,86","116,87","116,88","116,89","116,90","116,91","116,92","116,93","116,94","116,95","116,96","116,97","116,98","116,99","117,100","117,101","117,102","117,103","117,104","117,105","117,106","117,107","117,108","117,109","117,110","117,111","117,112","117,113","117,114","117,115","117,116","117,117","117,118","117,119","117,120","117,121","117,122","117,123","117,124","117,125","117,126","117,127","117,128","117,129","117,130","117,131","117,132","117,133","117,134","117,135","117,136","117,137","117,138","117,139","117,140","117,141","117,142","117,143","117,144","117,145","117,146","117,147","117,148","117,149","117,150","117,151","117,152","117,153","117,154","117,155","117,160","117,80","117,81","117,82","117,83","117,84","117,85","117,86","117,87","117,88","117,89","117,90","117,91","117,92","117,93","117,94","117,95","117,96","117,97","117,98","117,99","118,100","118,101","118,102","118,103","118,104","118,105","118,106","118,107","118,108","118,109","118,110","118,111","118,112","118,113","118,114","118,115","118,116","118,117","118,118","118,119","118,120","118,121","118,122","118,123","118,124","118,125","118,126","118,127","118,128","118,129","118,130","118,131","118,132","118,133","118,134","118,135","118,136","118,137","118,138","118,139","118,140","118,141","118,142","118,143","118,144","118,145","118,146","118,147","118,148","118,149","118,150","118,151","118,152","118,153","118,154","118,80","118,81","118,82","118,83","118,84","118,85","118,86","118,87","118,88","118,89","118,90","118,91","118,92","118,93","118,94","118,95","118,96","118,97","118,98","118,99","119,100","119,101","119,102","119,103","119,104","119,105","119,106","119,107","119,108","119,109","119,110","119,111","119,112","119,113","119,114","119,115","119,116","119,117","119,118","119,119","119,120","119,121","119,122","119,123","119,124","119,125","119,126","119,127","119,128","119,129","119,130","119,131","119,132","119,133","119,134","119,135","119,136","119,137","119,138","119,139","119,140","119,141","119,142","119,143","119,144","119,145","119,146","119,147","119,148","119,149","119,150","119,151","119,152","119,153","119,154","119,81","119,82","119,83","119,84","119,85","119,86","119,87","119,88","119,89","119,90","119,91","119,92","119,93","119,94","119,95","119,96","119,97","119,98","119,99","120,100","120,101","120,102","120,103","120,104","120,105","120,106","120,107","120,108","120,109","120,110","120,111","120,112","120,113","120,114","120,115","120,116","120,117","120,118","120,119","120,120","120,121","120,122","120,123","120,124","120,125","120,126","120,127","120,128","120,129","120,130","120,131","120,132","120,133","120,134","120,135","120,136","120,137","120,138","120,139","120,140","120,141","120,142","120,143","120,144","120,145","120,146","120,147","120,148","120,149","120,150","120,151","120,152","120,153","120,154","120,155","120,81","120,82","120,83","120,84","120,85","120,86","120,87","120,88","120,89","120,90","120,91","120,92","120,93","120,94","120,95","120,96","120,97","120,98","120,99","121,100","121,101","121,102","121,103","121,104","121,105","121,106","121,107","121,108","121,109","121,110","121,111","121,112","121,113","121,114","121,115","121,116","121,117","121,118","121,119","121,120","121,121","121,122","121,123","121,124","121,125","121,126","121,127","121,128","121,129","121,130","121,131","121,132","121,133","121,134","121,135","121,136","121,137","121,138","121,139","121,140","121,141","121,142","121,143","121,144","121,145","121,146","121,147","121,148","121,149","121,150","121,151","121,152","121,153","121,154","121,155","121,156","121,81","121,82","121,83","121,84","121,85","121,86","121,87","121,88","121,89","121,90","121,91","121,92","121,93","121,94","121,95","121,96","121,97","121,98","121,99","122,100","122,101","122,102","122,103","122,104","122,105","122,106","122,107","122,108","122,109","122,110","122,111","122,112","122,113","122,114","122,115","122,116","122,117","122,118","122,119","122,120","122,121","122,122","122,123","122,124","122,125","122,126","122,127","122,128","122,129","122,130","122,131","122,132","122,133","122,134","122,135","122,136","122,137","122,138","122,139","122,140","122,141","122,142","122,143","122,144","122,145","122,146","122,147","122,148","122,149","122,150","122,151","122,152","122,153","122,154","122,82","122,83","122,84","122,85","122,86","122,87","122,88","122,89","122,90","122,91","122,92","122,93","122,94","122,95","122,96","122,97","122,98","122,99","123,100","123,101","123,102","123,103","123,104","123,105","123,106","123,107","123,108","123,109","123,110","123,111","123,112","123,113","123,114","123,115","123,116","123,117","123,118","123,119","123,120","123,121","123,122","123,123","123,124","123,125","123,126","123,127","123,128","123,129","123,130","123,131","123,132","123,133","123,134","123,135","123,136","123,137","123,138","123,139","123,140","123,141","123,142","123,143","123,144","123,145","123,146","123,147","123,148","123,149","123,150","123,151","123,152","123,153","123,82","123,83","123,84","123,85","123,86","123,87","123,88","123,89","123,90","123,91","123,92","123,93","123,94","123,95","123,96","123,97","123,98","123,99","124,100","124,101","124,102","124,103","124,104","124,105","124,106","124,107","124,108","124,109","124,110","124,111","124,112","124,113","124,114","124,115","124,116","124,117","124,118","124,119","124,120","124,121","124,122","124,123","124,124","124,125","124,126","124,127","124,128","124,129","124,130","124,131","124,132","124,133","124,134","124,135","124,136","124,137","124,138","124,139","124,140","124,141","124,142","124,143","124,144","124,145","124,146","124,147","124,148","124,149","124,150","124,151","124,152","124,153","124,154","124,81","124,82","124,83","124,84","124,85","124,86","124,87","124,88","124,89","124,90","124,91","124,92","124,93","124,94","124,95","124,96","124,97","124,98","124,99","125,100","125,101","125,102","125,103","125,104","125,105","125,106","125,107","125,108","125,109","125,110","125,111","125,112","125,113","125,114","125,115","125,116","125,117","125,118","125,119","125,120","125,121","125,122","125,123","125,124","125,125","125,126","125,127","125,128","125,129","125,130","125,131","125,132","125,133","125,134","125,135","125,136","125,137","125,138","125,139","125,140","125,141","125,142","125,143","125,144","125,145","125,146","125,147","125,148","125,149","125,150","125,151","125,152","125,153","125,154","125,155","125,81","125,82","125,83","125,84","125,85","125,86","125,87","125,88","125,89","125,90","125,91","125,92","125,93","125,94","125,95","125,96","125,97","125,98","125,99","126,100","126,101","126,102","126,103","126,104","126,105","126,106","126,107","126,108","126,109","126,110","126,111","126,112","126,113","126,114","126,115","126,116","126,117","126,118","126,119","126,120","126,121","126,122","126,123","126,124","126,125","126,126","126,127","126,128","126,129","126,130","126,131","126,132","126,133","126,134","126,135","126,136","126,137","126,138","126,139","126,140","126,141","126,142","126,143","126,144","126,145","126,146","126,147","126,148","126,149","126,150","126,151","126,152","126,156","126,83","126,84","126,85","126,86","126,87","126,88","126,89","126,90","126,91","126,92","126,93","126,94","126,95","126,96","126,97","126,98","126,99","127,100","127,101","127,102","127,103","127,104","127,105","127,106","127,107","127,108","127,109","127,110","127,111","127,112","127,113","127,114","127,115","127,116","127,117","127,118","127,119","127,120","127,121","127,122","127,123","127,124","127,125","127,126","127,127","127,128","127,129","127,130","127,131","127,132","127,133","127,134","127,135","127,136","127,137","127,138","127,139","127,140","127,141","127,142","127,143","127,144","127,145","127,146","127,147","127,148","127,149","127,150","127,151","127,155","127,84","127,85","127,86","127,87","127,88","127,89","127,90","127,91","127,92","127,93","127,94","127,95","127,96","127,97","127,98","127,99","128,100","128,101","128,102","128,103","128,104","128,105","128,106","128,107","128,108","128,109","128,110","128,111","128,112","128,113","128,114","128,115","128,116","128,117","128,118","128,119","128,120","128,121","128,122","128,123","128,124","128,125","128,126","128,127","128,128","128,129","128,130","128,131","128,132","128,133","128,134","128,135","128,136","128,137","128,138","128,139","128,140","128,141","128,142","128,143","128,144","128,145","128,146","128,147","128,148","128,149","128,150","128,151","128,152","128,84","128,85","128,86","128,87","128,88","128,89","128,90","128,91","128,92","128,93","128,94","128,95","128,96","128,97","128,98","128,99","129,100","129,101","129,102","129,103","129,104","129,105","129,106","129,107","129,108","129,109","129,110","129,111","129,112","129,113","129,114","129,115","129,116","129,117","129,118","129,119","129,120","129,121","129,122","129,123","129,124","129,125","129,126","129,127","129,128","129,129","129,130","129,131","129,132","129,133","129,134","129,135","129,136","129,137","129,138","129,139","129,140","129,141","129,142","129,143","129,144","129,145","129,146","129,147","129,148","129,149","129,150","129,85","129,86","129,87","129,88","129,89","129,90","129,91","129,92","129,93","129,94","129,95","129,96","129,97","129,98","129,99","130,100","130,101","130,102","130,103","130,104","130,105","130,106","130,107","130,108","130,109","130,110","130,111","130,112","130,113","130,114","130,115","130,116","130,117","130,118","130,119","130,120","130,121","130,122","130,123","130,124","130,125","130,126","130,127","130,128","130,129","130,130","130,131","130,132","130,133","130,134","130,135","130,136","130,137","130,138","130,139","130,140","130,141","130,142","130,143","130,144","130,145","130,146","130,147","130,148","130,149","130,87","130,88","130,89","130,90","130,91","130,92","130,93","130,94","130,95","130,96","130,97","130,98","130,99","131,100","131,101","131,102","131,103","131,104","131,105","131,106","131,107","131,108","131,109","131,110","131,111","131,112","131,113","131,114","131,115","131,116","131,117","131,118","131,119","131,120","131,121","131,122","131,123","131,124","131,125","131,126","131,127","131,128","131,129","131,130","131,131","131,132","131,133","131,134","131,135","131,136","131,137","131,138","131,139","131,140","131,141","131,142","131,143","131,144","131,145","131,146","131,147","131,148","131,87","131,88","131,89","131,90","131,91","131,92","131,93","131,94","131,95","131,96","131,97","131,98","131,99","132,100","132,101","132,102","132,103","132,104","132,105","132,106","132,107","132,108","132,109","132,110","132,111","132,112","132,113","132,114","132,115","132,116","132,117","132,118","132,119","132,120","132,121","132,122","132,123","132,124","132,125","132,126","132,127","132,128","132,129","132,130","132,131","132,132","132,133","132,134","132,135","132,136","132,137","132,138","132,139","132,140","132,141","132,142","132,143","132,144","132,145","132,146","132,147","132,148","132,149","132,150","132,84","132,85","132,86","132,87","132,88","132,89","132,90","132,91","132,92","132,93","132,94","132,95","132,96","132,97","132,98","132,99","133,100","133,101","133,102","133,103","133,104","133,105","133,106","133,107","133,108","133,109","133,110","133,111","133,112","133,113","133,114","133,115","133,116","133,117","133,118","133,119","133,120","133,121","133,122","133,123","133,124","133,125","133,126","133,127","133,128","133,129","133,130","133,131","133,132","133,133","133,134","133,135","133,136","133,137","133,138","133,139","133,140","133,141","133,142","133,143","133,144","133,145","133,146","133,147","133,148","133,149","133,150","133,151","133,84","133,85","133,86","133,87","133,88","133,89","133,90","133,91","133,92","133,93","133,94","133,95","133,96","133,97","133,98","133,99","134,100","134,101","134,102","134,103","134,104","134,105","134,106","134,107","134,108","134,109","134,110","134,111","134,112","134,113","134,114","134,115","134,116","134,117","134,119","134,120","134,121","134,122","134,123","134,124","134,125","134,126","134,127","134,128","134,129","134,130","134,131","134,132","134,133","134,134","134,135","134,136","134,137","134,138","134,139","134,140","134,141","134,142","134,143","134,144","134,145","134,147","134,148","134,149","134,150","134,151","134,152","134,84","134,85","134,86","134,87","134,88","134,89","134,90","134,91","134,92","134,93","134,94","134,95","134,96","134,97","134,98","134,99","135,100","135,101","135,102","135,103","135,104","135,105","135,106","135,107","135,108","135,109","135,110","135,111","135,112","135,113","135,114","135,115","135,116","135,119","135,120","135,121","135,122","135,123","135,124","135,125","135,126","135,127","135,128","135,129","135,130","135,131","135,132","135,133","135,134","135,135","135,136","135,137","135,138","135,139","135,140","135,141","135,142","135,143","135,144","135,147","135,148","135,149","135,150","135,151","135,84","135,85","135,86","135,87","135,88","135,89","135,91","135,92","135,93","135,94","135,95","135,96","135,97","135,98","135,99","136,100","136,101","136,102","136,103","136,104","136,105","136,106","136,107","136,108","136,109","136,110","136,111","136,112","136,113","136,114","136,115","136,116","136,120","136,121","136,122","136,123","136,124","136,125","136,126","136,127","136,128","136,129","136,130","136,131","136,132","136,133","136,134","136,135","136,136","136,137","136,138","136,139","136,140","136,141","136,142","136,144","136,147","136,148","136,149","136,150","136,85","136,86","136,87","136,88","136,92","136,93","136,94","136,95","136,96","136,97","136,98","136,99","137,100","137,101","137,102","137,103","137,104","137,105","137,106","137,107","137,108","137,109","137,110","137,111","137,112","137,113","137,114","137,121","137,122","137,123","137,124","137,125","137,126","137,127","137,128","137,129","137,130","137,131","137,132","137,133","137,134","137,135","137,136","137,137","137,138","137,139","137,140","137,141","137,142","137,148","137,149","137,151","137,84","137,85","137,93","137,94","137,95","137,96","137,97","137,98","137,99","138,100","138,101","138,102","138,103","138,104","138,105","138,106","138,107","138,108","138,109","138,110","138,111","138,112","138,122","138,123","138,124","138,125","138,126","138,127","138,128","138,129","138,130","138,131","138,132","138,133","138,134","138,135","138,136","138,137","138,138","138,139","138,140","138,93","138,96","138,97","138,98","138,99","139,100","139,101","139,102","139,103","139,104","139,105","139,106","139,107","139,108","139,109","139,110","139,112","139,124","139,125","139,126","139,127","139,128","139,129","139,130","139,131","139,132","139,133","139,134","139,135","139,136","139,137","139,138","139,97","139,98","14,117","14,118","140,102","140,105","140,107","140,109","140,110","140,126","140,128","140,130","140,131","140,133","140,136","140,137","140,138","140,139","140,97","140,98","140,99","141,105","141,130","141,131","141,137","141,138","141,97","141,98","141,99","143,131","36,117","36,118","37,118","38,116","38,117","38,118","38,119","38,120","38,121","39,114","39,115","39,116","39,117","39,118","39,119","39,120","39,121","40,115","40,116","40,117","40,118","40,119","40,120","40,121","41,115","41,116","41,117","41,118","41,119","41,120","41,121","42,115","42,116","42,117","42,118","42,119","42,120","42,121","43,115","43,116","43,117","43,118","43,119","43,120","44,117","44,118","45,111","45,112","45,113","45,114","45,115","45,116","45,117","45,118","45,119","45,120","45,121","45,122","45,124","46,108","46,109","46,111","46,112","46,113","46,114","46,115","46,116","46,117","46,118","46,119","46,120","46,121","46,122","46,123","46,124","46,125","46,127","47,109","47,110","47,111","47,112","47,113","47,114","47,115","47,116","47,117","47,118","47,119","47,120","47,121","47,122","47,123","47,124","47,125","47,126","47,127","48,107","48,108","48,109","48,110","48,111","48,112","48,113","48,114","48,115","48,116","48,117","48,118","48,119","48,120","48,121","48,122","48,123","48,124","48,125","48,126","48,127","48,128","49,107","49,108","49,109","49,110","49,111","49,112","49,113","49,114","49,115","49,116","49,117","49,118","49,119","49,120","49,121","49,122","49,123","49,124","49,125","49,126","49,127","49,128","49,129","49,132","50,102","50,103","50,104","50,105","50,106","50,107","50,108","50,109","50,110","50,111","50,112","50,113","50,114","50,115","50,116","50,117","50,118","50,119","50,120","50,121","50,122","50,123","50,124","50,125","50,126","50,127","50,128","50,129","50,131","50,132","50,133","51,102","51,103","51,104","51,105","51,106","51,107","51,108","51,109","51,110","51,111","51,112","51,113","51,114","51,115","51,116","51,117","51,118","51,119","51,120","51,121","51,122","51,123","51,124","51,125","51,126","51,127","51,128","51,129","51,130","51,131","51,132","51,133","52,102","52,103","52,104","52,105","52,106","52,107","52,108","52,109","52,110","52,111","52,112","52,113","52,114","52,115","52,116","52,117","52,118","52,119","52,120","52,121","52,122","52,123","52,124","52,125","52,126","52,127","52,128","52,129","52,130","52,131","52,132","53,105","53,106","53,107","53,108","53,109","53,110","53,111","53,112","53,113","53,114","53,115","53,116","53,117","53,118","53,119","53,120","53,121","53,122","53,123","53,124","53,125","53,126","53,127","53,128","53,129","53,130","53,131","54,103","54,104","54,105","54,106","54,107","54,108","54,109","54,110","54,111","54,112","54,113","54,114","54,115","54,116","54,117","54,118","54,119","54,120","54,121","54,122","54,123","54,124","54,125","54,126","54,127","54,128","54,129","54,130","54,131","55,104","55,105","55,106","55,107","55,108","55,109","55,110","55,111","55,112","55,113","55,114","55,115","55,116","55,117","55,118","55,119","55,120","55,121","55,122","55,123","55,124","55,125","55,126","55,127","55,128","55,129","55,130","55,131","55,132","55,133","56,104","56,105","56,106","56,107","56,108","56,109","56,110","56,111","56,112","56,113","56,114","56,115","56,116","56,117","56,118","56,119","56,120","56,121","56,122","56,123","56,124","56,125","56,126","56,127","56,128","56,129","56,130","56,131","56,132","57,103","57,104","57,105","57,106","57,107","57,108","57,109","57,110","57,111","57,112","57,113","57,114","57,115","57,116","57,117","57,118","57,119","57,120","57,121","57,122","57,123","57,124","57,125","57,126","57,127","57,128","57,129","57,130","57,131","57,132","58,102","58,103","58,104","58,105","58,106","58,107","58,108","58,109","58,110","58,111","58,112","58,113","58,114","58,115","58,116","58,117","58,118","58,119","58,120","58,121","58,122","58,123","58,124","58,125","58,126","58,127","58,128","58,129","58,130","58,131","58,132","58,133","58,134","59,101","59,102","59,103","59,104","59,105","59,106","59,107","59,108","59,109","59,110","59,111","59,112","59,113","59,114","59,115","59,116","59,117","59,118","59,119","59,120","59,121","59,122","59,123","59,124","59,125","59,126","59,127","59,128","59,129","59,130","59,131","59,132","59,133","59,134","60,101","60,102","60,103","60,104","60,105","60,106","60,107","60,108","60,109","60,110","60,111","60,112","60,113","60,114","60,115","60,116","60,117","60,118","60,119","60,120","60,121","60,122","60,123","60,124","60,125","60,126","60,127","60,128","60,129","60,130","60,131","60,132","61,103","61,104","61,105","61,106","61,107","61,108","61,109","61,110","61,111","61,112","61,113","61,114","61,115","61,116","61,117","61,118","61,119","61,120","61,121","61,122","61,123","61,124","61,125","61,126","61,127","61,128","61,129","61,130","61,131","61,132","62,104","62,105","62,106","62,107","62,108","62,109","62,110","62,111","62,112","62,113","62,114","62,115","62,116","62,117","62,118","62,119","62,120","62,121","62,122","62,123","62,124","62,125","62,126","62,127","62,128","62,129","62,130","62,131","62,132","63,103","63,104","63,105","63,106","63,107","63,108","63,109","63,110","63,111","63,112","63,113","63,114","63,115","63,116","63,117","63,118","63,119","63,120","63,121","63,122","63,123","63,124","63,125","63,126","63,127","63,128","63,129","63,130","63,131","63,132","64,103","64,104","64,105","64,106","64,107","64,108","64,109","64,110","64,111","64,112","64,113","64,114","64,115","64,116","64,117","64,118","64,119","64,120","64,121","64,122","64,123","64,124","64,125","64,126","64,127","64,128","64,129","64,130","64,131","64,132","64,133","65,104","65,105","65,106","65,107","65,108","65,109","65,110","65,111","65,112","65,113","65,114","65,115","65,116","65,117","65,118","65,119","65,120","65,121","65,122","65,123","65,124","65,125","65,126","65,127","65,128","65,129","65,130","65,131","66,105","66,106","66,107","66,108","66,109","66,110","66,111","66,112","66,113","66,114","66,115","66,116","66,117","66,118","66,119","66,120","66,121","66,122","66,123","66,124","66,125","66,126","66,127","66,128","66,129","66,130","66,131","67,104","67,106","67,107","67,108","67,109","67,110","67,111","67,112","67,113","67,114","67,115","67,116","67,117","67,118","67,119","67,120","67,121","67,122","67,123","67,124","67,125","67,126","67,127","67,128","67,129","68,106","68,107","68,108","68,109","68,110","68,111","68,112","68,113","68,114","68,115","68,116","68,117","68,118","68,119","68,120","68,121","68,122","68,123","68,124","68,125","68,126","68,127","68,128","68,129","69,107","69,108","69,109","69,110","69,111","69,112","69,113","69,114","69,115","69,116","69,117","69,118","69,119","69,120","69,121","69,122","69,123","69,124","69,125","69,126","69,127","69,128","70,108","70,109","70,110","70,111","70,112","70,113","70,114","70,115","70,116","70,117","70,118","70,119","70,120","70,121","70,122","70,123","70,124","70,125","70,126","70,127","71,108","71,109","71,110","71,111","71,112","71,113","71,114","71,115","71,116","71,117","71,118","71,119","71,120","71,121","71,122","71,123","71,124","71,125","71,126","72,111","72,112","72,113","72,114","72,115","72,116","72,117","72,118","72,119","72,120","72,121","72,122","72,123","72,124","72,125","73,114","73,115","73,116","73,117","73,118","73,119","73,120","73,121","73,122","74,107","74,108","74,109","74,112","74,113","74,114","74,115","74,116","74,117","74,118","74,119","74,120","74,121","74,122","74,123","74,124","74,125","75,101","75,105","75,107","75,108","75,109","75,110","75,111","75,112","75,113","75,114","75,115","75,116","75,117","75,118","75,119","75,120","75,121","75,122","75,123","75,124","75,125","75,126","75,127","75,128","75,129","75,130","75,134","76,101","76,104","76,105","76,106","76,107","76,108","76,109","76,110","76,111","76,112","76,113","76,114","76,115","76,116","76,117","76,118","76,119","76,120","76,121","76,122","76,123","76,124","76,125","76,126","76,127","76,128","76,129","76,130","76,131","76,132","76,133","76,134","77,101","77,102","77,103","77,104","77,105","77,106","77,107","77,108","77,109","77,110","77,111","77,112","77,113","77,114","77,115","77,116","77,117","77,118","77,119","77,120","77,121","77,122","77,123","77,124","77,125","77,126","77,127","77,128","77,129","77,130","77,131","77,132","77,133","77,134","77,137","77,138","77,145","78,100","78,101","78,102","78,103","78,104","78,105","78,106","78,107","78,108","78,109","78,110","78,111","78,112","78,113","78,114","78,115","78,116","78,117","78,118","78,119","78,120","78,121","78,122","78,123","78,124","78,125","78,126","78,127","78,128","78,129","78,130","78,131","78,132","78,133","78,134","78,135","78,136","78,137","78,138","78,97","78,98","78,99","79,100","79,101","79,102","79,103","79,104","79,105","79,106","79,107","79,108","79,109","79,110","79,111","79,112","79,113","79,114","79,115","79,116","79,117","79,118","79,119","79,120","79,121","79,122","79,123","79,124","79,125","79,126","79,127","79,128","79,129","79,130","79,131","79,132","79,133","79,134","79,135","79,136","79,137","79,142","79,92","79,96","79,97","79,98","79,99","80,100","80,101","80,102","80,103","80,104","80,105","80,106","80,107","80,108","80,109","80,110","80,111","80,112","80,113","80,114","80,115","80,116","80,117","80,118","80,119","80,120","80,121","80,122","80,123","80,124","80,125","80,126","80,127","80,128","80,129","80,130","80,131","80,132","80,133","80,134","80,135","80,136","80,137","80,138","80,139","80,142","80,143","80,144","80,91","80,92","80,93","80,96","80,97","80,98","80,99","81,100","81,101","81,102","81,103","81,104","81,105","81,106","81,107","81,108","81,109","81,110","81,111","81,112","81,113","81,114","81,115","81,116","81,117","81,118","81,119","81,120","81,121","81,122","81,123","81,124","81,125","81,126","81,127","81,128","81,129","81,130","81,131","81,132","81,133","81,134","81,135","81,136","81,137","81,138","81,139","81,140","81,141","81,142","81,143","81,144","81,92","81,93","81,94","81,95","81,96","81,97","81,98","81,99","82,100","82,101","82,102","82,103","82,104","82,105","82,106","82,107","82,108","82,109","82,110","82,111","82,112","82,113","82,114","82,115","82,116","82,117","82,118","82,119","82,120","82,121","82,122","82,123","82,124","82,125","82,126","82,127","82,128","82,129","82,130","82,131","82,132","82,133","82,134","82,135","82,136","82,137","82,138","82,139","82,140","82,141","82,142","82,143","82,92","82,93","82,94","82,95","82,96","82,97","82,98","82,99","83,100","83,101","83,102","83,103","83,104","83,105","83,106","83,107","83,108","83,109","83,110","83,111","83,112","83,113","83,114","83,115","83,116","83,117","83,118","83,119","83,120","83,121","83,122","83,123","83,124","83,125","83,126","83,127","83,128","83,129","83,130","83,131","83,132","83,133","83,134","83,135","83,136","83,137","83,138","83,139","83,140","83,141","83,142","83,143","83,92","83,93","83,94","83,95","83,96","83,97","83,98","83,99","84,100","84,101","84,102","84,103","84,104","84,105","84,106","84,107","84,108","84,109","84,110","84,111","84,112","84,113","84,114","84,115","84,116","84,117","84,118","84,119","84,120","84,121","84,122","84,123","84,124","84,125","84,126","84,127","84,128","84,129","84,130","84,131","84,132","84,133","84,134","84,135","84,136","84,137","84,138","84,139","84,140","84,141","84,142","84,143","84,144","84,90","84,91","84,92","84,93","84,94","84,95","84,96","84,97","84,98","84,99","85,100","85,101","85,102","85,103","85,104","85,105","85,106","85,107","85,108","85,109","85,110","85,111","85,112","85,113","85,114","85,115","85,116","85,117","85,118","85,119","85,120","85,121","85,122","85,123","85,124","85,125","85,126","85,127","85,128","85,129","85,130","85,131","85,132","85,133","85,134","85,135","85,136","85,137","85,138","85,139","85,140","85,141","85,142","85,143","85,144","85,145","85,151","85,153","85,85","85,90","85,91","85,92","85,93","85,94","85,95","85,96","85,97","85,98","85,99","86,100","86,101","86,102","86,103","86,104","86,105","86,106","86,107","86,108","86,109","86,110","86,111","86,112","86,113","86,114","86,115","86,116","86,117","86,118","86,119","86,120","86,121","86,122","86,123","86,124","86,125","86,126","86,127","86,128","86,129","86,130","86,131","86,132","86,133","86,134","86,135","86,136","86,137","86,138","86,139","86,140","86,141","86,142","86,143","86,144","86,145","86,146","86,150","86,151","86,152","86,153","86,82","86,84","86,85","86,86","86,89","86,90","86,91","86,92","86,93","86,94","86,95","86,96","86,97","86,98","86,99","87,100","87,101","87,102","87,103","87,104","87,105","87,106","87,107","87,108","87,109","87,110","87,111","87,112","87,113","87,114","87,115","87,116","87,117","87,118","87,119","87,120","87,121","87,122","87,123","87,124","87,125","87,126","87,127","87,128","87,129","87,130","87,131","87,132","87,133","87,134","87,135","87,136","87,137","87,138","87,139","87,140","87,141","87,142","87,143","87,144","87,145","87,146","87,147","87,149","87,150","87,151","87,152","87,83","87,84","87,85","87,86","87,89","87,90","87,91","87,92","87,93","87,94","87,95","87,96","87,97","87,98","87,99","88,100","88,101","88,102","88,103","88,104","88,105","88,106","88,107","88,108","88,109","88,110","88,111","88,112","88,113","88,114","88,115","88,116","88,117","88,118","88,119","88,120","88,121","88,122","88,123","88,124","88,125","88,126","88,127","88,128","88,129","88,130","88,131","88,132","88,133","88,134","88,135","88,136","88,137","88,138","88,139","88,140","88,141","88,142","88,143","88,144","88,145","88,146","88,147","88,149","88,150","88,151","88,152","88,153","88,82","88,83","88,84","88,85","88,86","88,88","88,89","88,90","88,91","88,92","88,93","88,94","88,95","88,96","88,97","88,98","88,99","89,100","89,101","89,102","89,103","89,104","89,105","89,106","89,107","89,108","89,109","89,110","89,111","89,112","89,113","89,114","89,115","89,116","89,117","89,118","89,119","89,120","89,121","89,122","89,123","89,124","89,125","89,126","89,127","89,128","89,129","89,130","89,131","89,132","89,133","89,134","89,135","89,136","89,137","89,138","89,139","89,140","89,141","89,142","89,143","89,144","89,145","89,146","89,147","89,148","89,149","89,150","89,151","89,152","89,153","89,82","89,83","89,84","89,85","89,86","89,87","89,88","89,89","89,90","89,91","89,92","89,93","89,94","89,95","89,96","89,97","89,98","89,99","90,100","90,101","90,102","90,103","90,104","90,105","90,106","90,107","90,108","90,109","90,110","90,111","90,112","90,113","90,114","90,115","90,116","90,117","90,118","90,119","90,120","90,121","90,122","90,123","90,124","90,125","90,126","90,127","90,128","90,129","90,130","90,131","90,132","90,133","90,134","90,135","90,136","90,137","90,138","90,139","90,140","90,141","90,142","90,143","90,144","90,145","90,146","90,147","90,148","90,149","90,150","90,151","90,152","90,81","90,83","90,84","90,85","90,86","90,87","90,88","90,89","90,90","90,91","90,92","90,93","90,94","90,95","90,96","90,97","90,98","90,99","91,100","91,101","91,102","91,103","91,104","91,105","91,106","91,107","91,108","91,109","91,110","91,111","91,112","91,113","91,114","91,115","91,116","91,117","91,118","91,119","91,120","91,121","91,122","91,123","91,124","91,125","91,126","91,127","91,128","91,129","91,130","91,131","91,132","91,133","91,134","91,135","91,136","91,137","91,138","91,139","91,140","91,141","91,142","91,143","91,144","91,145","91,146","91,147","91,148","91,149","91,150","91,85","91,86","91,87","91,88","91,89","91,90","91,91","91,92","91,93","91,94","91,95","91,96","91,97","91,98","91,99","92,100","92,101","92,102","92,103","92,104","92,105","92,106","92,107","92,108","92,109","92,110","92,111","92,112","92,113","92,114","92,115","92,116","92,117","92,118","92,119","92,120","92,121","92,122","92,123","92,124","92,125","92,126","92,127","92,128","92,129","92,130","92,131","92,132","92,133","92,134","92,135","92,136","92,137","92,138","92,139","92,140","92,141","92,142","92,143","92,144","92,145","92,146","92,147","92,148","92,149","92,150","92,85","92,86","92,87","92,88","92,89","92,90","92,91","92,92","92,93","92,94","92,95","92,96","92,97","92,98","92,99","93,100","93,101","93,102","93,103","93,104","93,105","93,106","93,107","93,108","93,109","93,110","93,111","93,112","93,113","93,114","93,115","93,116","93,117","93,118","93,119","93,120","93,121","93,122","93,123","93,124","93,125","93,126","93,127","93,128","93,129","93,130","93,131","93,132","93,133","93,134","93,135","93,136","93,137","93,138","93,139","93,140","93,141","93,142","93,143","93,144","93,145","93,146","93,147","93,148","93,149","93,150","93,151","93,153","93,83","93,84","93,85","93,86","93,87","93,88","93,89","93,90","93,91","93,92","93,93","93,94","93,95","93,96","93,97","93,98","93,99","94,100","94,101","94,102","94,103","94,104","94,105","94,106","94,107","94,108","94,109","94,110","94,111","94,112","94,113","94,114","94,115","94,116","94,117","94,118","94,119","94,120","94,121","94,122","94,123","94,124","94,125","94,126","94,127","94,128","94,129","94,130","94,131","94,132","94,133","94,134","94,135","94,136","94,137","94,138","94,139","94,140","94,141","94,142","94,143","94,144","94,145","94,146","94,147","94,148","94,149","94,150","94,151","94,152","94,82","94,83","94,84","94,85","94,86","94,87","94,88","94,89","94,90","94,91","94,92","94,93","94,94","94,95","94,96","94,97","94,98","94,99","95,100","95,101","95,102","95,103","95,104","95,105","95,106","95,107","95,108","95,109","95,110","95,111","95,112","95,113","95,114","95,115","95,116","95,117","95,118","95,119","95,120","95,121","95,122","95,123","95,124","95,125","95,126","95,127","95,128","95,129","95,130","95,131","95,132","95,133","95,134","95,135","95,136","95,137","95,138","95,139","95,140","95,141","95,142","95,143","95,144","95,145","95,146","95,147","95,148","95,149","95,150","95,151","95,152","95,153","95,81","95,83","95,84","95,85","95,86","95,87","95,88","95,89","95,90","95,91","95,92","95,93","95,94","95,95","95,96","95,97","95,98","95,99","96,100","96,101","96,102","96,103","96,104","96,105","96,106","96,107","96,108","96,109","96,110","96,111","96,112","96,113","96,114","96,115","96,116","96,117","96,118","96,119","96,120","96,121","96,122","96,123","96,124","96,125","96,126","96,127","96,128","96,129","96,130","96,131","96,132","96,133","96,134","96,135","96,136","96,137","96,138","96,139","96,140","96,141","96,142","96,143","96,144","96,145","96,146","96,147","96,148","96,149","96,150","96,151","96,152","96,154","96,155","96,156","96,80","96,81","96,82","96,83","96,84","96,85","96,86","96,87","96,88","96,89","96,90","96,91","96,92","96,93","96,94","96,95","96,96","96,97","96,98","96,99","97,100","97,101","97,102","97,103","97,104","97,105","97,106","97,107","97,108","97,109","97,110","97,111","97,112","97,113","97,114","97,115","97,116","97,117","97,118","97,119","97,120","97,121","97,122","97,123","97,124","97,125","97,126","97,127","97,128","97,129","97,130","97,131","97,132","97,133","97,134","97,135","97,136","97,137","97,138","97,139","97,140","97,141","97,142","97,143","97,144","97,145","97,146","97,147","97,148","97,149","97,150","97,151","97,152","97,153","97,154","97,155","97,79","97,81","97,82","97,83","97,84","97,85","97,86","97,87","97,88","97,89","97,90","97,91","97,92","97,93","97,94","97,95","97,96","97,97","97,98","97,99","98,100","98,101","98,102","98,103","98,104","98,105","98,106","98,107","98,108","98,109","98,110","98,111","98,112","98,113","98,114","98,115","98,116","98,117","98,118","98,119","98,120","98,121","98,122","98,123","98,124","98,125","98,126","98,127","98,128","98,129","98,130","98,131","98,132","98,133","98,134","98,135","98,136","98,137","98,138","98,139","98,140","98,141","98,142","98,143","98,144","98,145","98,146","98,147","98,148","98,149","98,150","98,151","98,152","98,153","98,82","98,83","98,84","98,85","98,86","98,87","98,88","98,89","98,90","98,91","98,92","98,93","98,94","98,95","98,96","98,97","98,98","98,99","99,100","99,101","99,102","99,103","99,104","99,105","99,106","99,107","99,108","99,109","99,110","99,111","99,112","99,113","99,114","99,115","99,116","99,117","99,118","99,119","99,120","99,121","99,122","99,123","99,124","99,125","99,126","99,127","99,128","99,129","99,130","99,131","99,132","99,133","99,134","99,135","99,136","99,137","99,138","99,139","99,140","99,141","99,142","99,143","99,144","99,145","99,146","99,147","99,148","99,149","99,150","99,151","99,152","99,153","99,154","99,82","99,83","99,84","99,85","99,86","99,87","99,88","99,89","99,90","99,91","99,92","99,93","99,94","99,95","99,96","99,97","99,98","99,99"]} }
    ],
    create() { return load(this.scenarios[this.scenario ?? 0].world); },
    check: function (world) { return sameState(world, this.scenarios[this.scenario ?? 0].expect); },
    success: "That matches the SwissEduc solution.",
    fail: "Not yet. The clovers or Kara's place still differ from the sample solution.",
    i18n: { mn: {
      title: "Мандельбротын олонлог",
      prompt: "Мандельбротын олонлогийг зур. Нүд бүрт z = z² + c-г 100 хүртэл удаа давтаарай. 2 радиустай тойргийн дотор үлдвэл хошоонгор тавь. world.getSizeX() болон world.getSizeY() нь өргөн, өндрийг өгнө. Энэ ертөнц 200×200.",
      success: "SwissEduc-ийн шийдэлтэй таарлаа.",
      fail: "Хараахан болоогүй. Хошоонгор эсвэл Карагийн байр жишээ шийдлээс зөрж байна.",
    } },
  },
  {
    id: "play",
    level: "free",
    title: "Playground",
    prompt: "Paint trees, clovers, and mushrooms, then write any program you like. Click Kara to turn her.",
    starter: "// Try a loop, or push the mushroom.\nwhile (!kara.treeFront()) {\n  if (kara.onLeaf()) {\n    kara.removeLeaf();\n  }\n  kara.move();\n}\n",
    solution: "",
    tools: true,
    create: fromMap(`
############
#          #
#   ###    #
#          #
#          #
#@...   #  #
#          #
# .  $     #
#          #
############`),
    check: null,
    success: "Program finished.",
    fail: "",
    i18n: { mn: {
      title: "Тоглоомын талбай",
      prompt: "Мод, хошоонгор, мөөг зураад дурын програм бич. Караг эргүүлэхийн тулд түүн дээр дар.",
      success: "Програм дууслаа.",
    } },
  }
];

let number = 0;
for (const task of tasks) {
  if (task.level === "free") task.kicker = "★";
  else {
    number += 1;
    task.kicker = String(number).padStart(2, "0");
  }
}
