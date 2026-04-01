const fs = require("fs");
const h = fs.readFileSync("index.html", "utf8");
const m = h.match(/<script>\s*([\s\S]*)<\/script>/);
if (!m) throw new Error("no script");
new Function(m[1]);
console.log("JS syntax OK");
