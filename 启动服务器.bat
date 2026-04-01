@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 答题页: http://localhost:5173/
echo 导出 Excel: http://localhost:5173/admin.html
echo 按 Ctrl+C 可停止服务
node server.js
pause
