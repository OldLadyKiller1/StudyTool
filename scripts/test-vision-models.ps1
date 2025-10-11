# 视觉模型测试脚本
# 用于测试Ollama视觉模型是否正常工作

Write-Host "🔍 视觉模型测试工具" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# 检查Node.js是否安装
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js 版本: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js 未安装或未在PATH中" -ForegroundColor Red
    Write-Host "请先安装Node.js: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# 检查Ollama是否运行
Write-Host "`n🔍 检查Ollama服务状态..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get -TimeoutSec 5
    Write-Host "✅ Ollama服务正在运行" -ForegroundColor Green
} catch {
    Write-Host "❌ Ollama服务未运行" -ForegroundColor Red
    Write-Host "请先启动Ollama服务: ollama serve" -ForegroundColor Yellow
    exit 1
}

# 运行测试脚本
Write-Host "`n🧪 运行视觉模型测试..." -ForegroundColor Yellow
try {
    node scripts/test-vision-models.js
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ 测试完成" -ForegroundColor Green
    } else {
        Write-Host "`n❌ 测试失败" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "`n❌ 运行测试时出错: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`n💡 如果遇到问题，请检查:" -ForegroundColor Yellow
Write-Host "  1. Ollama服务是否正常运行" -ForegroundColor White
Write-Host "  2. 是否安装了视觉模型 (ollama pull llava:7b)" -ForegroundColor White
Write-Host "  3. 模型是否支持多模态功能" -ForegroundColor White
Write-Host "  4. 网络连接是否正常" -ForegroundColor White
