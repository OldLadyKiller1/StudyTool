#!/usr/bin/env pwsh

Write-Host "🚀 正在启动面试助手完整开发环境..." -ForegroundColor Green

Write-Host ""
Write-Host "📋 可用的启动命令：" -ForegroundColor Yellow
Write-Host "  npm run dev:smart    - 智能启动（检查LLM状态后决定）" -ForegroundColor Cyan
Write-Host "  npm run dev:full     - 强制启动所有服务（LLM + 开发环境）" -ForegroundColor Cyan
Write-Host "  npm run dev:with-llm - 启动LLM + 开发环境" -ForegroundColor Cyan
Write-Host "  npm run dev          - 仅启动开发环境（不包含LLM）" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔍 检查 LLM 服务状态..." -ForegroundColor Blue

try {
    $response = Invoke-WebRequest -Uri "http://localhost:11434/api/tags" -TimeoutSec 5 -ErrorAction Stop
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ LLM 服务已在运行" -ForegroundColor Green
        Write-Host "🚀 启动开发环境..." -ForegroundColor Blue
        npm run dev
    }
} catch {
    Write-Host "🔄 LLM 服务未运行，启动完整环境..." -ForegroundColor Yellow
    npm run dev:full
}

Write-Host ""
Write-Host "按任意键继续..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
