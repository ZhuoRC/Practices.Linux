@echo off
echo ================================
echo 启动学习进度系统
echo ================================
echo.

echo [1/2] 正在更新课程列表...
node learning_status\generate_courses.js
if %errorlevel% neq 0 (
    echo 错误: 无法更新课程列表
    echo 请确保安装了 Node.js
    pause
    exit /b 1
)
echo.

echo [2/2] 正在启动本地服务器...
echo 请在浏览器中访问: http://localhost:8000/learning_progress.html
echo.
echo 按 Ctrl+C 停止服务器
echo ================================
echo.

python -m http.server 8000
