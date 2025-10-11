#!/usr/bin/env node

/**
 * Ollama 服务管理脚本
 */

import { spawn, exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PID_FILE = path.join(__dirname, '../logs/ollama.pid');
const LOG_FILE = path.join(__dirname, '../logs/ollama.log');

// 确保日志目录存在
const logDir = path.dirname(LOG_FILE);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

/**
 * 检查 Ollama 服务是否运行
 */
async function isServiceRunning() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * 启动 Ollama 服务
 */
async function startService() {
  console.log('🚀 启动 Ollama 服务...');

  // 检查是否已经在运行
  if (await isServiceRunning()) {
    console.log('✅ Ollama 服务已经在运行');
    return true;
  }

  return new Promise((resolve, reject) => {
    const process = spawn('ollama', ['serve'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: true,
      shell: true
    });

    // 保存进程 ID
    fs.writeFileSync(PID_FILE, process.pid.toString());

    // 重定向输出到日志文件
    const logStream = fs.createWriteStream(LOG_FILE, { flags: 'a' });
    process.stdout.pipe(logStream);
    process.stderr.pipe(logStream);

    // 等待服务启动
    setTimeout(async () => {
      if (await isServiceRunning()) {
        console.log('✅ Ollama 服务启动成功');
        console.log(`📝 日志文件: ${LOG_FILE}`);
        console.log(`🆔 进程 ID: ${process.pid}`);
        resolve(true);
      } else {
        console.log('❌ Ollama 服务启动失败');
        reject(new Error('服务启动失败'));
      }
    }, 3000);

    process.on('error', (error) => {
      console.error('❌ 启动 Ollama 服务时发生错误:', error.message);
      reject(error);
    });
  });
}

/**
 * 停止 Ollama 服务
 */
async function stopService() {
  console.log('🛑 停止 Ollama 服务...');

  try {
    // 读取进程 ID
    if (fs.existsSync(PID_FILE)) {
      const pid = fs.readFileSync(PID_FILE, 'utf8').trim();
      console.log(`🆔 停止进程: ${pid}`);

      // 在 Windows 上使用 taskkill
      if (process.platform === 'win32') {
        exec(`taskkill /PID ${pid} /F`, (error) => {
          if (error) {
            console.log('⚠️  进程可能已经停止');
          } else {
            console.log('✅ 进程已停止');
          }
        });
      } else {
        // 在 Unix 系统上使用 kill
        exec(`kill ${pid}`, (error) => {
          if (error) {
            console.log('⚠️  进程可能已经停止');
          } else {
            console.log('✅ 进程已停止');
          }
        });
      }

      // 删除 PID 文件
      fs.unlinkSync(PID_FILE);
    } else {
      console.log('⚠️  未找到 PID 文件，尝试停止所有 Ollama 进程');
      
      if (process.platform === 'win32') {
        exec('taskkill /IM ollama.exe /F', (error) => {
          if (error) {
            console.log('⚠️  没有找到运行中的 Ollama 进程');
          } else {
            console.log('✅ 所有 Ollama 进程已停止');
          }
        });
      } else {
        exec('pkill -f ollama', (error) => {
          if (error) {
            console.log('⚠️  没有找到运行中的 Ollama 进程');
          } else {
            console.log('✅ 所有 Ollama 进程已停止');
          }
        });
      }
    }

    // 等待服务停止
    setTimeout(async () => {
      if (!(await isServiceRunning())) {
        console.log('✅ Ollama 服务已停止');
      } else {
        console.log('⚠️  服务可能仍在运行');
      }
    }, 2000);

  } catch (error) {
    console.error('❌ 停止服务时发生错误:', error.message);
  }
}

/**
 * 重启 Ollama 服务
 */
async function restartService() {
  console.log('🔄 重启 Ollama 服务...');
  await stopService();
  await new Promise(resolve => setTimeout(resolve, 2000));
  await startService();
}

/**
 * 检查服务状态
 */
async function checkStatus() {
  console.log('📊 检查 Ollama 服务状态...');

  const isRunning = await isServiceRunning();
  if (isRunning) {
    console.log('✅ Ollama 服务正在运行');
    
    try {
      const response = await fetch('http://localhost:11434/api/tags');
      if (response.ok) {
        const data = await response.json();
        const models = data.models || [];
        console.log(`📋 已安装模型: ${models.length} 个`);
        models.forEach(model => {
          console.log(`  - ${model.name} (${model.size})`);
        });
      }
    } catch (error) {
      console.log('⚠️  无法获取模型列表');
    }
  } else {
    console.log('❌ Ollama 服务未运行');
  }

  // 检查 PID 文件
  if (fs.existsSync(PID_FILE)) {
    const pid = fs.readFileSync(PID_FILE, 'utf8').trim();
    console.log(`🆔 记录中的进程 ID: ${pid}`);
  } else {
    console.log('📝 未找到 PID 文件');
  }
}

/**
 * 显示日志
 */
function showLogs(lines = 50) {
  console.log(`📝 显示最近 ${lines} 行日志:`);
  
  if (fs.existsSync(LOG_FILE)) {
    const logContent = fs.readFileSync(LOG_FILE, 'utf8');
    const logLines = logContent.split('\n');
    const recentLines = logLines.slice(-lines).join('\n');
    console.log(recentLines);
  } else {
    console.log('📝 日志文件不存在');
  }
}

/**
 * 主函数
 */
async function main() {
  const command = process.argv[2];

  switch (command) {
    case 'start':
      await startService();
      break;
    case 'stop':
      await stopService();
      break;
    case 'restart':
      await restartService();
      break;
    case 'status':
      await checkStatus();
      break;
    case 'logs':
      const lines = parseInt(process.argv[3]) || 50;
      showLogs(lines);
      break;
    default:
      console.log('🔧 Ollama 服务管理工具');
      console.log('');
      console.log('用法: node ollama-service.js <command>');
      console.log('');
      console.log('命令:');
      console.log('  start    启动 Ollama 服务');
      console.log('  stop     停止 Ollama 服务');
      console.log('  restart  重启 Ollama 服务');
      console.log('  status   检查服务状态');
      console.log('  logs     显示日志 (可选参数: 行数)');
      console.log('');
      console.log('示例:');
      console.log('  node ollama-service.js start');
      console.log('  node ollama-service.js logs 100');
      break;
  }
}

// 运行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export {
  startService,
  stopService,
  restartService,
  checkStatus,
  isServiceRunning
};
