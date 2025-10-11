const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

/**
 * 设置Ollama脚本
 */
async function setupOllama() {
  console.log('🚀 开始设置Ollama...')
  
  const ollamaDir = path.join(__dirname, '..', 'ollama')
  
  try {
    // 创建ollama目录
    if (!fs.existsSync(ollamaDir)) {
      fs.mkdirSync(ollamaDir, { recursive: true })
      console.log('✅ 创建ollama目录')
    }
    
    // 检查Ollama是否已安装
    try {
      execSync('ollama --version', { stdio: 'pipe' })
      console.log('✅ Ollama已安装')
    } catch (error) {
      console.log('❌ Ollama未安装，请先安装Ollama')
      console.log('请访问: https://ollama.ai/download')
      process.exit(1)
    }
    
    // 检查Ollama服务是否运行
    try {
      execSync('ollama list', { stdio: 'pipe' })
      console.log('✅ Ollama服务正在运行')
    } catch (error) {
      console.log('⚠️  Ollama服务未运行，正在启动...')
      // 在Windows上启动Ollama服务
      if (process.platform === 'win32') {
        execSync('start ollama serve', { stdio: 'pipe' })
      } else {
        execSync('ollama serve &', { stdio: 'pipe' })
      }
      
      // 等待服务启动
      await new Promise(resolve => setTimeout(resolve, 5000))
    }
    
    // 下载默认模型
    console.log('📥 正在下载默认模型...')
    try {
      execSync('ollama pull llama2', { stdio: 'inherit' })
      console.log('✅ 模型下载完成')
    } catch (error) {
      console.log('⚠️  模型下载失败，请手动下载: ollama pull llama2')
    }
    
    // 创建启动脚本
    const startScript = process.platform === 'win32' ? 'start-ollama.bat' : 'start-ollama.sh'
    const startScriptPath = path.join(ollamaDir, startScript)
    
    if (process.platform === 'win32') {
      const batContent = `@echo off
echo 启动Ollama服务...
ollama serve
pause`
      fs.writeFileSync(startScriptPath, batContent)
    } else {
      const shContent = `#!/bin/bash
echo "启动Ollama服务..."
ollama serve`
      fs.writeFileSync(startScriptPath, shContent)
      fs.chmodSync(startScriptPath, '755')
    }
    
    console.log('✅ 设置完成！')
    console.log('📝 使用说明:')
    console.log('   - 启动Ollama: npm run ollama:start')
    console.log('   - 停止Ollama: npm run ollama:stop')
    console.log('   - 查看模型: ollama list')
    console.log('   - 下载模型: ollama pull <model-name>')
    
  } catch (error) {
    console.error('❌ 设置失败:', error.message)
    process.exit(1)
  }
}

setupOllama()
