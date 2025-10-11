const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')

/**
 * 停止Ollama服务脚本
 */
async function stopOllama() {
  console.log('🛑 停止Ollama服务...')
  
  try {
    // 读取进程ID
    const pidFile = path.join(__dirname, '..', 'ollama', 'ollama.pid')
    
    if (fs.existsSync(pidFile)) {
      const pid = fs.readFileSync(pidFile, 'utf8').trim()
      console.log('📝 找到进程ID:', pid)
      
      try {
        // 停止进程
        if (process.platform === 'win32') {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'pipe' })
        } else {
          execSync(`kill ${pid}`, { stdio: 'pipe' })
        }
        console.log('✅ Ollama服务已停止')
      } catch (error) {
        console.log('⚠️  进程可能已经停止')
      }
      
      // 删除PID文件
      fs.unlinkSync(pidFile)
    } else {
      console.log('⚠️  未找到PID文件，尝试通过进程名停止...')
      
      try {
        if (process.platform === 'win32') {
          execSync('taskkill /IM ollama.exe /F', { stdio: 'pipe' })
        } else {
          execSync('pkill -f ollama', { stdio: 'pipe' })
        }
        console.log('✅ Ollama服务已停止')
      } catch (error) {
        console.log('⚠️  未找到运行中的Ollama进程')
      }
    }
    
  } catch (error) {
    console.error('❌ 停止失败:', error.message)
    process.exit(1)
  }
}

stopOllama()
