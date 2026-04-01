# Lifeline 部署到 Render（手机公网访问）

这个项目已经支持直接部署到 Render，仓库里也带了 `render.yaml`。

## 0. 你会得到什么

- 一个公网地址（手机可直接打开）
- 成绩提交可用（`/api/submit`）
- 管理页可用（`/admin.html`）
- 成绩文件持久化到 Render 磁盘（`data/submissions.jsonl`）

## 1. 推送到 GitHub

在项目根目录执行：

```powershell
git init
git add .
git commit -m "init: deploy lifeline to render"
git branch -M main
git remote add origin <你的仓库地址>
git push -u origin main
```

如果你已经是 Git 仓库，只需要 `git add/commit/push` 最新改动即可。

## 2. 在 Render 创建服务

1. 打开 [Render 控制台](https://dashboard.render.com/)
2. 点击 `New +` -> `Blueprint`
3. 选择你刚推送的 GitHub 仓库
4. Render 会自动识别根目录的 `render.yaml`
5. 确认后开始部署

## 3. 首次部署后必须做

1. 进入服务设置 -> `Environment`
2. 把 `LIFELINE_ADMIN_TOKEN` 从默认值改成你自己的密钥（不要用默认）
3. 保存并触发一次重启/重部署

## 4. 手机上怎么访问

- 答题页：`https://<你的服务域名>/`
- 管理页：`https://<你的服务域名>/admin.html`
- 导出接口：`https://<你的服务域名>/api/export.xlsx?token=<你的密钥>`

## 5. 常见问题

- **部署失败（Node 版本问题）**  
  `render.yaml` 已固定 `NODE_VERSION=20`，通常可直接解决。

- **成绩好像没保存**  
  确认服务已挂载磁盘，并且 `mountPath` 是 `/opt/render/project/src/data`（已在 `render.yaml` 配置）。

- **导出提示 Forbidden**  
  检查 URL 里的 `token` 是否与 `LIFELINE_ADMIN_TOKEN` 一致。

