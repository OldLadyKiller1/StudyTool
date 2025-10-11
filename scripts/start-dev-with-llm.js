#!/usr/bin/env node

import { spawn } from 'child_process'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const concurrently = require('concurrently')

/**
 * 检查 LLM 服务是否正在运行
 */
async function checkLLMService() {
  try {
    const response = await fetch('http://localhost:11434/api/tags')
    return response.ok
  } catch (error) {
    return false
  }
}

/**
 * 启动开发环境（包含 LLM 服务）
 */
async function startDevWithLLM() {
  console.log('🚀 正在启动面试助手开发环境...')
  
  // 检查 LLM 服务是否已运行
  const isLLMRunning = await checkLLMService()
  
  if (isLLMRunning) {
    console.log('✅ LLM 服务已在运行，直接启动开发环境')
    // 只启动开发环境
    const devProcess = concurrently([
      {
        name: 'vite',
        command: 'npm run dev:vite',
        prefixColor: 'cyan'
      },
      {
        name: 'electron',
        command: 'npm run dev:electron:direct',
        prefixColor: 'magenta'
      }
    ], {
      killOthers: ['failure', 'success'],
      prefix: 'name',
      restartTries: 3
    })
    
    devProcess.result.then(() => {
      console.log('🎉 开发环境已启动完成')
    }).catch((error) => {
      console.error('❌ 开发环境启动失败:', error)
      process.exit(1)
    })
  } else {
    console.log('🔄 LLM 服务未运行，正在启动...')
    // 启动 LLM 服务和开发环境
    const fullProcess = concurrently([
      {
        name: 'llm',
        command: 'npm run llm:start',
        prefixColor: 'green'
      },
      {
        name: 'vite',
        command: 'npm run dev:vite',
        prefixColor: 'cyan'
      },
      {
        name: 'electron',
        command: 'npm run dev:electron:direct',
        prefixColor: 'magenta'
      }
    ], {
      killOthers: ['failure', 'success'],
      prefix: 'name',
      restartTries: 3
    })
    
    fullProcess.result.then(() => {
      console.log('🎉 完整开发环境已启动完成')
    }).catch((error) => {
      console.error('❌ 开发环境启动失败:', error)
      process.exit(1)
    })
  }
}

// 处理进程退出
process.on('SIGINT', () => {
  console.log('\n🛑 正在停止开发环境...')
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n🛑 正在停止开发环境...')
  process.exit(0)
})

// 启动开发环境
startDevWithLLM().catch((error) => {
  console.error('❌ 启动失败:', error)
  process.exit(1)
})
