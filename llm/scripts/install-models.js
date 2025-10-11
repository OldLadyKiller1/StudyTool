#!/usr/bin/env node

/**
 * 安装推荐的 LLM 模型
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, '../config/ollama.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const recommendedModels = Object.entries(config.config.models)
  .filter(([_, model]) => model.recommended)
  .map(([key, model]) => model.name);

console.log('🚀 开始安装推荐的 LLM 模型...');
console.log(`📋 推荐模型: ${recommendedModels.join(', ')}`);

/**
 * 执行 Ollama 命令
 */
function runOllamaCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    console.log(`🔧 执行命令: ollama ${command} ${args.join(' ')}`);
    
    const process = spawn('ollama', [command, ...args], {
      stdio: 'inherit',
      shell: true
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`命令执行失败，退出码: ${code}`));
      }
    });

    process.on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * 检查 Ollama 是否已安装
 */
async function checkOllamaInstallation() {
  try {
    await runOllamaCommand('--version');
    console.log('✅ Ollama 已安装');
    return true;
  } catch (error) {
    console.error('❌ Ollama 未安装或未在 PATH 中');
    console.error('请访问 https://ollama.ai/download 下载并安装 Ollama');
    return false;
  }
}

/**
 * 检查 Ollama 服务是否运行
 */
async function checkOllamaService() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    if (response.ok) {
      console.log('✅ Ollama 服务正在运行');
      return true;
    }
  } catch (error) {
    console.log('⚠️  Ollama 服务未运行，正在启动...');
    try {
      await runOllamaCommand('serve');
      // 等待服务启动
      await new Promise(resolve => setTimeout(resolve, 3000));
      return true;
    } catch (error) {
      console.error('❌ 无法启动 Ollama 服务');
      return false;
    }
  }
  return false;
}

/**
 * 安装单个模型
 */
async function installModel(modelName) {
  try {
    console.log(`📥 正在安装模型: ${modelName}`);
    await runOllamaCommand('pull', [modelName]);
    console.log(`✅ 模型 ${modelName} 安装成功`);
    return true;
  } catch (error) {
    console.error(`❌ 模型 ${modelName} 安装失败:`, error.message);
    return false;
  }
}

/**
 * 列出已安装的模型
 */
async function listInstalledModels() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    if (response.ok) {
      const data = await response.json();
      return data.models || [];
    }
  } catch (error) {
    console.error('❌ 无法获取已安装模型列表');
  }
  return [];
}

/**
 * 主函数
 */
async function main() {
  try {
    // 检查 Ollama 安装
    const isInstalled = await checkOllamaInstallation();
    if (!isInstalled) {
      process.exit(1);
    }

    // 检查服务状态
    const isRunning = await checkOllamaService();
    if (!isRunning) {
      process.exit(1);
    }

    // 获取已安装模型
    const installedModels = await listInstalledModels();
    const installedModelNames = installedModels.map(model => model.name.split(':')[0]);

    console.log(`📋 已安装模型: ${installedModelNames.join(', ') || '无'}`);

    // 安装推荐模型
    const results = [];
    for (const modelName of recommendedModels) {
      if (installedModelNames.includes(modelName)) {
        console.log(`⏭️  模型 ${modelName} 已安装，跳过`);
        results.push({ model: modelName, success: true, skipped: true });
      } else {
        const success = await installModel(modelName);
        results.push({ model: modelName, success, skipped: false });
      }
    }

    // 显示安装结果
    console.log('\n📊 安装结果:');
    results.forEach(({ model, success, skipped }) => {
      if (skipped) {
        console.log(`⏭️  ${model}: 已存在`);
      } else if (success) {
        console.log(`✅ ${model}: 安装成功`);
      } else {
        console.log(`❌ ${model}: 安装失败`);
      }
    });

    const successCount = results.filter(r => r.success).length;
    const totalCount = results.length;

    console.log(`\n🎉 安装完成: ${successCount}/${totalCount} 个模型安装成功`);

    if (successCount > 0) {
      console.log('\n🚀 现在可以使用以下命令测试模型:');
      console.log('ollama run llama2 "你好，请介绍一下自己"');
    }

  } catch (error) {
    console.error('❌ 安装过程中发生错误:', error.message);
    process.exit(1);
  }
}

// 运行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { installModel, listInstalledModels, checkOllamaInstallation };
