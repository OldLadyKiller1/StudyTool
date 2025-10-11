#!/usr/bin/env node

/**
 * 快速启动本地 LLM 服务
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 学习助手本地 LLM 快速启动');
console.log('================================');

/**
 * 检查 Ollama 是否已安装
 */
async function checkOllamaInstallation() {
  return new Promise((resolve) => {
    const process = spawn('ollama', ['--version'], { stdio: 'pipe' });
    
    process.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Ollama 已安装');
        resolve(true);
      } else {
        console.log('❌ Ollama 未安装');
        console.log('请访问 https://ollama.ai/download 下载并安装 Ollama');
        resolve(false);
      }
    });

    process.on('error', () => {
      console.log('❌ Ollama 未安装');
      console.log('请访问 https://ollama.ai/download 下载并安装 Ollama');
      resolve(false);
    });
  });
}

/**
 * 启动 Ollama 服务
 */
async function startOllamaService() {
  console.log('🔧 启动 Ollama 服务...');
  
  return new Promise((resolve) => {
    const process = spawn('ollama', ['serve'], {
      stdio: 'pipe',
      detached: true,
      shell: true
    });

    // 等待服务启动
    setTimeout(async () => {
      try {
        const response = await fetch('http://localhost:11434/api/tags');
        if (response.ok) {
          console.log('✅ Ollama 服务启动成功');
          resolve(true);
        } else {
          console.log('❌ Ollama 服务启动失败');
          resolve(false);
        }
      } catch (error) {
        console.log('❌ Ollama 服务启动失败');
        resolve(false);
      }
    }, 3000);
  });
}

/**
 * 安装推荐模型
 */
async function installRecommendedModels() {
  console.log('📥 安装推荐模型...');
  
  const recommendedModels = ['llama2', 'mistral'];
  const results = [];

  for (const model of recommendedModels) {
    try {
      console.log(`📥 正在安装 ${model}...`);
      
      const process = spawn('ollama', ['pull', model], {
        stdio: 'inherit',
        shell: true
      });

      await new Promise((resolve, reject) => {
        process.on('close', (code) => {
          if (code === 0) {
            console.log(`✅ ${model} 安装成功`);
            results.push({ model, success: true });
            resolve();
          } else {
            console.log(`❌ ${model} 安装失败`);
            results.push({ model, success: false });
            reject(new Error(`安装失败: ${model}`));
          }
        });
      });
    } catch (error) {
      console.log(`❌ ${model} 安装失败:`, error.message);
      results.push({ model, success: false });
    }
  }

  return results;
}

/**
 * 测试模型
 */
async function testModel(modelName = 'llama2') {
  console.log(`🧪 测试模型 ${modelName}...`);
  
  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        prompt: '你好，请简单介绍一下自己',
        stream: false,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`✅ 模型 ${modelName} 测试成功`);
      console.log(`📝 响应: ${data.response.substring(0, 100)}...`);
      return true;
    } else {
      console.log(`❌ 模型 ${modelName} 测试失败`);
      return false;
    }
  } catch (error) {
    console.log(`❌ 模型 ${modelName} 测试失败:`, error.message);
    return false;
  }
}

/**
 * 显示使用说明
 */
function showUsageInstructions() {
  console.log('\n🎉 本地 LLM 部署完成！');
  console.log('================================');
  console.log('');
  console.log('📋 可用命令:');
  console.log('  npm run llm:start     - 启动 LLM 服务');
  console.log('  npm run llm:stop      - 停止 LLM 服务');
  console.log('  npm run llm:status    - 查看服务状态');
  console.log('  npm run llm:logs      - 查看日志');
  console.log('  npm run llm:install   - 安装更多模型');
  console.log('  npm run llm:list      - 列出已安装模型');
  console.log('');
  console.log('🔧 手动命令:');
  console.log('  ollama serve          - 启动服务');
  console.log('  ollama list           - 列出模型');
  console.log('  ollama run llama2     - 运行模型');
  console.log('');
  console.log('🌐 服务地址: http://localhost:11434');
  console.log('📚 文档: llm/README.md');
  console.log('');
  console.log('💡 提示: 现在可以在学习助手中使用本地 LLM 了！');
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

    // 启动服务
    const serviceStarted = await startOllamaService();
    if (!serviceStarted) {
      console.log('❌ 无法启动 Ollama 服务');
      process.exit(1);
    }

    // 安装推荐模型
    const installResults = await installRecommendedModels();
    const successCount = installResults.filter(r => r.success).length;
    
    if (successCount > 0) {
      // 测试第一个成功的模型
      const firstSuccessModel = installResults.find(r => r.success)?.model;
      if (firstSuccessModel) {
        await testModel(firstSuccessModel);
      }
    }

    // 显示使用说明
    showUsageInstructions();

  } catch (error) {
    console.error('❌ 启动过程中发生错误:', error.message);
    process.exit(1);
  }
}

// 运行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export {
  checkOllamaInstallation,
  startOllamaService,
  installRecommendedModels,
  testModel
};
