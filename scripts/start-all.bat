@echo off
echo 🚀 正在启动面试助手完整开发环境...

echo.
echo 📋 可用的启动命令：
echo   npm run dev:smart    - 智能启动（检查LLM状态后决定）
echo   npm run dev:full     - 强制启动所有服务（LLM + 开发环境）
echo   npm run dev:with-llm - 启动LLM + 开发环境
echo   npm run dev          - 仅启动开发环境（不包含LLM）
echo.

echo 🔍 检查 LLM 服务状态...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% == 0 (
    echo ✅ LLM 服务已在运行
    echo 🚀 启动开发环境...
    npm run dev
) else (
    echo 🔄 LLM 服务未运行，启动完整环境...
    npm run dev:full
)

pause
