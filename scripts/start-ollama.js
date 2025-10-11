const { execSync, spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

/**
 * 启动Ollama服务脚本
 */
async function startOllama() {
  console.log('🚀 启动Ollama服务...')
  
  try {
    // 检查Ollama是否已安装
    try {
      execSync('ollama --version', { stdio: 'pipe' })
    } catch (error) {
      console.log('❌ Ollama未安装，请先安装Ollama')
      console.log('请访问: https://ollama.ai/download')
      process.exit(1)
    }
    
    // 检查Ollama服务是否已经在运行
    try {
      execSync('ollama list', { stdio: 'pipe' })
      console.log('✅ Ollama服务已经在运行')
      return
    } catch (error) {
      console.log('⚠️  Ollama服务未运行，正在启动...')
    }
    
    // 启动Ollama服务
    const ollamaProcess = spawn('ollama', ['serve'], {
      stdio: 'inherit',
      detached: true,
    })
    
    // 保存进程ID
    const pidFile = path.join(__dirname, '..', 'ollama', 'ollama.pid')
    fs.writeFileSync(pidFile, ollamaProcess.pid.toString())
    
    console.log('✅ Ollama服务已启动')
    console.log('📝 进程ID:', ollamaProcess.pid)
    console.log('📝 停止服务: npm run ollama:stop')
    
    // 等待服务启动
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // 验证服务是否正常启动
    try {
      execSync('ollama list', { stdio: 'pipe' })
      console.log('✅ Ollama服务启动成功')
    } catch (error) {
      console.log('⚠️  Ollama服务启动可能失败，请检查日志')
    }
    
  } catch (error) {
    console.error('❌ 启动失败:', error.message)
    process.exit(1)
  }
}

startOllama()
