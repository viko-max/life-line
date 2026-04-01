/**
 * 本地答题服务：静态页面 + 提交成绩 + 管理员导出 Excel
 * 启动：npm start
 * 导出：浏览器打开 /admin.html ，或 GET /api/export.xlsx?token=你的密钥
 * 密钥：环境变量 LIFELINE_ADMIN_TOKEN（未设置时默认为 changeme，生产务必修改）
 */
const fs = require("fs");
const path = require("path");
const express = require("express");
const XLSX = require("xlsx");

const __root = __dirname;
const DATA_DIR = path.join(__root, "data");
const SUBMISSIONS_FILE = path.join(DATA_DIR, "submissions.jsonl");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readAllSubmissions() {
  ensureDataDir();
  if (!fs.existsSync(SUBMISSIONS_FILE)) return [];
  const text = fs.readFileSync(SUBMISSIONS_FILE, "utf8");
  return text
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function appendSubmission(row) {
  ensureDataDir();
  fs.appendFileSync(SUBMISSIONS_FILE, JSON.stringify(row) + "\n", "utf8");
}

const app = express();
app.use(express.json({ limit: "48kb" }));

app.post("/api/submit", (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const className = String(body.className || "").trim();
  const studentId = String(body.studentId || "").trim();
  if (!name || !className || !studentId) {
    return res.status(400).json({ ok: false, error: "缺少姓名、班级或学号" });
  }
  const row = {
    submittedAt: new Date().toISOString(),
    name: name.slice(0, 64),
    className: className.slice(0, 64),
    studentId: studentId.slice(0, 32),
    score: Math.max(0, Math.floor(Number(body.score) || 0)),
    maxScore: Math.max(0, Math.floor(Number(body.maxScore) || 0)),
    role: String(body.role || "").slice(0, 200),
  };
  appendSubmission(row);
  res.json({ ok: true });
});

app.get("/api/export.xlsx", (req, res) => {
  const token = String(req.query.token || "");
  const adminToken = process.env.LIFELINE_ADMIN_TOKEN || "changeme";
  if (token !== adminToken) {
    return res.status(403).type("text/plain").send("Forbidden：密钥错误或未提供 token");
  }
  const rows = readAllSubmissions();
  const sheetData = rows.map((r) => {
    const pct =
      r.maxScore > 0 ? Math.round((r.score / r.maxScore) * 10000) / 100 : 0;
    return {
      提交时间: r.submittedAt,
      姓名: r.name,
      班级: r.className,
      学号: r.studentId,
      得分: r.score,
      满分: r.maxScore,
      正确率: r.maxScore ? pct + "%" : "",
      人设: r.role,
    };
  });

  const wb = XLSX.utils.book_new();
  let ws;
  if (sheetData.length === 0) {
    ws = XLSX.utils.aoa_to_sheet([
      ["提交时间", "姓名", "班级", "学号", "得分", "满分", "正确率", "人设"],
      ["（暂无记录）", "", "", "", "", "", "", ""],
    ]);
  } else {
    ws = XLSX.utils.json_to_sheet(sheetData);
  }
  XLSX.utils.book_append_sheet(wb, ws, "答题记录");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  const fname = "lifeline-quiz-" + new Date().toISOString().slice(0, 10) + ".xlsx";
  res.setHeader("Content-Disposition", 'attachment; filename="' + fname + '"');
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.send(buf);
});

app.use(express.static(__root));

const PORT = Number(process.env.PORT) || 5173;
app.listen(PORT, () => {
  console.log("答题页: http://localhost:" + PORT + "/");
  console.log("导出页: http://localhost:" + PORT + "/admin.html");
});
