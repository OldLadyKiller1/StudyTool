#!/usr/bin/env node

/**
 * 安装 LLaVA 7B 图像分析模型到本地目录
 */

import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 设置模型存储路径
const MODELS_PATH = path.join(__dirname, '../../llm/models');
const OLLAMA_EXE = 'C:\\Users\\' + process.env.USERNAME + '\\AppData\\Local\\Programs\\Ollama\\ollama.exe';

console.log('🖼️ 安装 LLaVA 7B 图像分析模型');
console.log('================================');
console.log(`📁 模型存储路径: ${MODELS_PATH}`);
console.log(`🔧 Ollama 路径: ${OLLAMA_EXE}`);

// 确保模型目录存在
if (!fs.existsSync(MODELS_PATH)) {
  fs.mkdirSync(MODELS_PATH, { recursive: true });
  console.log('✅ 创建模型存储目录');
}

/**
 * 执行 Ollama 命令
 */
function runOllamaCommand(command, args = []) {
  return new Promise((resolve, reject) => {
    console.log(`🔧 执行命令: ${OLLAMA_EXE} ${command} ${args.join(' ')}`);
    
    const process = spawn(OLLAMA_EXE, [command, ...args], {
      stdio: 'inherit',
      shell: true,
      env: {
        ...process.env,
        OLLAMA_MODELS: MODELS_PATH
      }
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
    console.error('❌ Ollama 未安装或路径不正确');
    console.error(`请检查 Ollama 是否安装在: ${OLLAMA_EXE}`);
    return false;
  }
}

/**
 * 检查服务是否运行
 */
async function checkServiceRunning() {
  try {
    const response = await fetch('http://localhost:11434/api/tags');
    return response.ok;
  } catch (error) {
    return false;
  }
}

/**
 * 获取已安装模型
 */
async function getInstalledModels() {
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
 * 安装 LLaVA 模型
 */
async function installLLaVA() {
  try {
    console.log('📥 正在安装 LLaVA 7B 模型...');
    console.log('📝 这是一个多模态视觉-语言模型，支持图像理解和分析');
    console.log('⏳ 模型大小约 4GB，下载可能需要几分钟时间...');
    
    await runOllamaCommand('pull', ['llava:7b']);
    console.log('✅ LLaVA 7B 模型安装成功');
    return true;
  } catch (error) {
    console.error('❌ LLaVA 7B 模型安装失败:', error.message);
    return false;
  }
}

/**
 * 测试 LLaVA 模型
 */
async function testLLaVA() {
  console.log('🧪 测试 LLaVA 7B 模型...');
  
  try {
    const testPrompt = '你好，请简单介绍一下自己。';
    
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llava:7b',
        prompt: testPrompt,
        stream: false,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✅ LLaVA 7B 模型测试成功');
      console.log(`📝 响应: ${data.response.substring(0, 100)}...`);
      return true;
    } else {
      console.log('❌ LLaVA 7B 模型测试失败');
      return false;
    }
  } catch (error) {
    console.log('❌ LLaVA 7B 模型测试失败:', error.message);
    return false;
  }
}

/**
 * 显示使用说明
 */
function showUsageInstructions() {
  console.log('\n🎉 LLaVA 7B 模型安装完成！');
  console.log('================================');
  console.log(`📁 模型存储位置: ${MODELS_PATH}`);
  console.log('');
  console.log('📋 已安装的模型:');
  console.log('  ✅ llava:7b - 多模态视觉-语言模型，支持图像理解和分析');
  console.log('');
  console.log('🔧 使用方法:');
  console.log('  # 直接使用模型');
  console.log('  ollama run llava:7b "请分析这张图片"');
  console.log('  ollama run llava:7b "描述图片内容"');
  console.log('  ollama run llava:7b "这张图片显示了什么？"');
  console.log('');
  console.log('  # 在学习助手中使用');
  console.log('  1. 启动应用: npm run dev');
  console.log('  2. 在 AI 助手中上传图片');
  console.log('  3. 询问关于图片的问题');
  console.log('');
  console.log('💡 提示:');
  console.log('  - LLaVA 支持图像理解和分析');
  console.log('  - 可以用于学习中的图表、代码截图分析');
  console.log('  - 支持中英文图像描述和分析');
  console.log('  - 模型文件存储在项目目录中，便于管理');
  console.log('');
  console.log('🌐 服务地址: http://localhost:11434');
  console.log(`📁 模型路径: ${MODELS_PATH}`);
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
    const isRunning = await checkServiceRunning();
    if (!isRunning) {
      console.log('⚠️  Ollama 服务未运行');
      console.log('请先启动 Ollama 服务:');
      console.log('1. 运行: llm/start-ollama-local.bat');
      console.log('2. 或者手动启动: ollama serve');
      process.exit(1);
    } else {
      console.log('✅ Ollama 服务正在运行');
    }

    // 获取已安装模型
    const installedModels = await getInstalledModels();
    const installedModelNames = installedModels.map(model => model.name);

    console.log(`📋 当前已安装模型: ${installedModelNames.join(', ') || '无'}`);

    // 检查 LLaVA 是否已安装
    if (installedModelNames.includes('llava:7b')) {
      console.log('⏭️  LLaVA 7B 模型已安装，跳过安装');
      console.log('🧪 测试现有模型...');
      await testLLaVA();
    } else {
      // 安装 LLaVA 模型
      const success = await installLLaVA();
      if (success) {
        // 测试模型
        await testLLaVA();
      }
    }

    // 显示使用说明
    showUsageInstructions();

  } catch (error) {
    console.error('❌ 安装过程中发生错误:', error.message);
    process.exit(1);
  }
}

// 运行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { installLLaVA, testLLaVA, checkOllamaInstallation };
