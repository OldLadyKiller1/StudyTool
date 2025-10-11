# PowerShell 脚本：安装图像分析模型到本地目录
Write-Host "安装图像分析模型到本地目录" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# 设置模型存储路径
$MODELS_PATH = "D:\interview_assistant\llm\models"
$OLLAMA_EXE = "C:\Users\$env:USERNAME\AppData\Local\Programs\Ollama\ollama.exe"

Write-Host "模型存储路径: $MODELS_PATH" -ForegroundColor Cyan
Write-Host "Ollama 路径: $OLLAMA_EXE" -ForegroundColor Cyan

# 创建模型目录
if (!(Test-Path $MODELS_PATH)) {
    New-Item -ItemType Directory -Path $MODELS_PATH -Force
    Write-Host "创建模型存储目录" -ForegroundColor Green
}

# 设置环境变量
$env:OLLAMA_MODELS = $MODELS_PATH

# 图像分析模型列表
$visionModels = @(
    @{
        name = "llava:7b"
        description = "多模态视觉-语言模型，支持图像理解和分析"
    },
    @{
        name = "bakllava:7b"
        description = "改进的多模态模型，更好的中文支持"
    },
    @{
        name = "qwen-vl:7b"
        description = "阿里云多模态模型，优秀的中文图像理解能力"
    }
)

Write-Host "`n开始安装图像分析模型..." -ForegroundColor Yellow

foreach ($model in $visionModels) {
    Write-Host "`n正在安装模型: $($model.name)" -ForegroundColor Cyan
    Write-Host "描述: $($model.description)" -ForegroundColor Gray
    
    try {
        & $OLLAMA_EXE pull $model.name
        Write-Host "✅ 模型 $($model.name) 安装成功" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ 模型 $($model.name) 安装失败: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n🎉 模型安装完成！" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green
Write-Host "📁 模型存储位置: $MODELS_PATH" -ForegroundColor Cyan
Write-Host "🌐 服务地址: http://localhost:11434" -ForegroundColor Cyan
Write-Host "`n💡 使用方法:" -ForegroundColor Yellow
Write-Host "  ollama run llava:7b `"请分析这张图片`"" -ForegroundColor White
Write-Host "  ollama run bakllava:7b `"描述图片内容`"" -ForegroundColor White
Write-Host "  ollama run qwen-vl:7b `"这张图片显示了什么？`"" -ForegroundColor White

Read-Host "`n按任意键继续..."
