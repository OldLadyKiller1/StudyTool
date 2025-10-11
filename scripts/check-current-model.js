#!/usr/bin/env node

/**
 * 检查当前使用的模型
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * 检查Ollama服务状态
 */
async function checkOllamaStatus() {
  return new Promise((resolve) => {
    const req = http.get(`${OLLAMA_BASE_URL}/api/tags`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            isRunning: true,
            models: jsonData.models || []
          });
        } catch (error) {
          resolve({
            isRunning: false,
            models: [],
            error: error.message
          });
        }
      });
    });
    
    req.on('error', (error) => {
      resolve({
        isRunning: false,
        models: [],
        error: error.message
      });
    });
    
    req.setTimeout(5000, () => {
      resolve({
        isRunning: false,
        models: [],
        error: '连接超时'
      });
    });
  });
}

/**
 * 测试模型功能
 */
async function testModel(modelName) {
  return new Promise((resolve) => {
    const testData = JSON.stringify({
      model: modelName,
      prompt: 'Hello, please respond with "Model working"',
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 50
      }
    });

    const options = {
      hostname: 'localhost',
      port: 11434,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(testData)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const jsonData = JSON.parse(data);
            resolve({
              success: true,
              response: jsonData.response,
              model: modelName
            });
          } catch (error) {
            resolve({
              success: false,
              error: '响应解析失败',
              model: modelName
            });
          }
        } else {
          resolve({
            success: false,
            error: `HTTP ${res.statusCode}`,
            model: modelName
          });
        }
      });
    });

    req.on('error', (error) => {
      resolve({
        success: false,
        error: error.message,
        model: modelName
      });
    });

    req.write(testData);
    req.end();
  });
}

/**
 * 主函数
 */
async function main() {
  console.log('🔍 检查当前使用的模型');
  console.log('================================');
  
  // 检查Ollama状态
  const status = await checkOllamaStatus();
  
  if (!status.isRunning) {
    console.log('❌ Ollama服务未运行');
    console.log('   请先启动Ollama服务: ollama serve');
    return;
  }
  
  console.log('✅ Ollama服务正在运行');
  console.log(`📋 已安装模型: ${status.models.map(m => m.name).join(', ')}`);
  
  // 检查配置中的模型
  const configModels = ['llava:7b', 'llama2', 'mistral', 'codellama'];
  const installedModelNames = status.models.map(m => m.name);
  
  console.log('\n🧪 测试模型功能:');
  console.log('================================');
  
  for (const model of configModels) {
    if (installedModelNames.includes(model)) {
      console.log(`\n测试模型: ${model}`);
      const result = await testModel(model);
      
      if (result.success) {
        console.log(`✅ ${model}: 工作正常`);
        console.log(`   响应: ${result.response.substring(0, 100)}...`);
      } else {
        console.log(`❌ ${model}: 测试失败 - ${result.error}`);
      }
    } else {
      console.log(`⏭️  ${model}: 未安装`);
    }
  }
  
  // 推荐配置
  console.log('\n💡 推荐配置:');
  console.log('================================');
  
  const workingModels = [];
  for (const model of configModels) {
    if (installedModelNames.includes(model)) {
      const result = await testModel(model);
      if (result.success) {
        workingModels.push(model);
      }
    }
  }
  
  if (workingModels.length > 0) {
    console.log('✅ 可用的模型:');
    workingModels.forEach(model => {
      const isMultimodal = ['llava:7b', 'llava', 'bakllava:7b', 'bakllava', 'qwen-vl:7b', 'qwen-vl'].includes(model);
      console.log(`  - ${model} ${isMultimodal ? '(支持多模态)' : '(仅文本)'}`);
    });
    
    const multimodalModels = workingModels.filter(m => 
      ['llava:7b', 'llava', 'bakllava:7b', 'bakllava', 'qwen-vl:7b', 'qwen-vl'].includes(m)
    );
    
    if (multimodalModels.length > 0) {
      console.log(`\n🎯 推荐用于图片识别: ${multimodalModels[0]}`);
    } else {
      console.log('\n⚠️  没有可用的多模态模型，图片识别功能将无法使用');
      console.log('   请安装多模态模型: ollama pull llava:7b');
    }
  } else {
    console.log('❌ 没有可用的模型');
  }
}

// 运行检查
main().catch(console.error);
