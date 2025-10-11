import { execSync, spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * 关闭所有服务的脚本
 */
async function stopAllServices() {
  console.log('🛑 正在关闭所有服务...')
  
  try {
    // 1. 停止 LLM 服务
    console.log('📡 停止 LLM 服务...')
    try {
      execSync('node llm/scripts/ollama-service.js stop', { stdio: 'pipe' })
      console.log('✅ LLM 服务已停止')
    } catch (error) {
      console.log('⚠️  LLM 服务可能已经停止或未运行')
    }

    // 2. 停止 Ollama 服务
    console.log('🤖 停止 Ollama 服务...')
    try {
      execSync('node scripts/stop-ollama.js', { stdio: 'pipe' })
      console.log('✅ Ollama 服务已停止')
    } catch (error) {
      console.log('⚠️  Ollama 服务可能已经停止或未运行')
    }

    // 3. 停止 Vite 开发服务器
    console.log('⚡ 停止 Vite 开发服务器...')
    try {
      if (process.platform === 'win32') {
        execSync('taskkill /IM node.exe /FI "WINDOWTITLE eq *vite*" /F', { stdio: 'pipe' })
      } else {
        execSync('pkill -f "vite"', { stdio: 'pipe' })
      }
      console.log('✅ Vite 开发服务器已停止')
    } catch (error) {
      console.log('⚠️  Vite 开发服务器可能已经停止或未运行')
    }

    // 4. 停止 Electron 进程
    console.log('🖥️  停止 Electron 进程...')
    try {
      if (process.platform === 'win32') {
        execSync('taskkill /IM electron.exe /F', { stdio: 'pipe' })
      } else {
        execSync('pkill -f "electron"', { stdio: 'pipe' })
      }
      console.log('✅ Electron 进程已停止')
    } catch (error) {
      console.log('⚠️  Electron 进程可能已经停止或未运行')
    }

    // 5. 停止所有相关的 Node.js 进程（作为备用）
    console.log('🔄 清理相关 Node.js 进程...')
    try {
      if (process.platform === 'win32') {
        // 在 Windows 上，只停止包含项目路径的 node 进程
        const projectPath = process.cwd().replace(/\\/g, '\\\\')
        execSync(`wmic process where "commandline like '%${projectPath}%' and name='node.exe'" delete`, { stdio: 'pipe' })
      } else {
        execSync('pkill -f "node.*interview-assistant"', { stdio: 'pipe' })
      }
      console.log('✅ 相关 Node.js 进程已清理')
    } catch (error) {
      console.log('⚠️  没有找到需要清理的 Node.js 进程')
    }

    console.log('🎉 所有服务已成功关闭！')
    
  } catch (error) {
    console.error('❌ 关闭服务时出错:', error.message)
    process.exit(1)
  }
}

// 直接运行此脚本
stopAllServices()

export { stopAllServices }
