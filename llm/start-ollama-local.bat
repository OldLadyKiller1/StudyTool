@echo off
echo 🚀 启动 Ollama 本地服务
echo ================================

REM 设置模型存储路径
set OLLAMA_MODELS=D:\interview_assistant\llm\models

REM 创建模型目录
if not exist "%OLLAMA_MODELS%" (
    mkdir "%OLLAMA_MODELS%"
    echo ✅ 创建模型存储目录: %OLLAMA_MODELS%
)

REM 启动 Ollama 服务
echo 🔧 启动 Ollama 服务...
echo 📁 模型存储路径: %OLLAMA_MODELS%
echo 🌐 服务地址: http://localhost:11434
echo.

REM 启动 Ollama 服务
"C:\Users\%USERNAME%\AppData\Local\Programs\Ollama\ollama.exe" serve

pause
