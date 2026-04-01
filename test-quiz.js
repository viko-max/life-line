const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const errors = [];
const vc = new VirtualConsole();
vc.on("error", (...args) => errors.push(args.join(" ")));
vc.on("jsdomError", (e) => errors.push(String(e)));

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(window) {
    window.navigator.clipboard = {
      writeText: () => Promise.resolve(),
    };
    window.HTMLAudioElement.prototype.play = function () {
      return Promise.resolve();
    };
    window.HTMLMediaElement.prototype.load = function () {};
    var fake2d = {
      fillRect: function () {},
      clearRect: function () {},
      fillStyle: "",
      save: function () {},
      restore: function () {},
      imageSmoothingEnabled: true,
    };
    window.HTMLCanvasElement.prototype.getContext = function (type) {
      if (type === "2d") return fake2d;
      return null;
    };
  },
});

const { window } = dom;
const { document } = window;

function fireCanplay() {
  const el = document.getElementById("bgm");
  if (el) el.dispatchEvent(new window.Event("canplay"));
}
for (let t = 0; t < 400; t += 20) {
  window.setTimeout(fireCanplay, t);
}

function click(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error("missing #" + id);
  el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
}

function pickFirstOption() {
  const btn = document.querySelector("#opts .opt");
  if (!btn) throw new Error("no option");
  btn.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
}

const nameEl = document.getElementById("field-name");
const classEl = document.getElementById("field-class");
const sidEl = document.getElementById("field-student-id");
if (nameEl) nameEl.value = "自动化测试";
if (classEl) classEl.value = "测例班";
if (sidEl) sidEl.value = "TEST0001";

click("go");

let guard = 0;
while (document.getElementById("s-quiz").classList.contains("on")) {
  if (guard++ > 200) throw new Error("quiz did not finish (max iterations)");
  const gate = document.getElementById("phase-gate");
  if (gate && gate.classList.contains("on")) {
    click("phase-next");
    continue;
  }
  pickFirstOption();
  click("next");
}

if (!document.getElementById("s-out").classList.contains("on")) {
  throw new Error("result screen not active");
}

if (errors.length) {
  console.error("Console errors:", errors);
  process.exit(1);
}
console.log("OK: full quiz flow, result screen shown (guard=" + guard + ")");
