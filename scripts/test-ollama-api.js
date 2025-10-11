#!/usr/bin/env node

/**
 * 测试Ollama API的正确格式
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * 测试不同的API格式
 */
async function testDifferentFormats() {
  console.log('🧪 测试不同的Ollama API格式');
  console.log('================================');
  
  // 格式1: 使用images数组
  console.log('\n📤 测试格式1: images数组');
  await testFormat1();
  
  // 格式2: 使用image字段
  console.log('\n📤 测试格式2: image字段');
  await testFormat2();
  
  // 格式3: 在prompt中嵌入图片
  console.log('\n📤 测试格式3: prompt中嵌入图片');
  await testFormat3();
}

async function testFormat1() {
  const requestBody = {
    model: 'llava:7b',
    prompt: '请描述这张图片',
    images: ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='],
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式1结果:', result.success ? '✅ 成功' : '❌ 失败', result.error || '');
}

async function testFormat2() {
  const requestBody = {
    model: 'llava:7b',
    prompt: '请描述这张图片',
    image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式2结果:', result.success ? '✅ 成功' : '❌ 失败', result.error || '');
}

async function testFormat3() {
  const requestBody = {
    model: 'llava:7b',
    prompt: '请分析这张图片: data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式3结果:', result.success ? '✅ 成功' : '❌ 失败', result.error || '');
}

async function sendRequest(requestBody) {
  return new Promise((resolve) => {
    const postData = JSON.stringify(requestBody);
    const options = {
      hostname: 'localhost',
      port: 11434,
      path: '/api/generate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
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
              response: jsonData.response
            });
          } catch (error) {
            resolve({
              success: false,
              error: '响应解析失败'
            });
          }
        } else {
          resolve({
            success: false,
            error: `HTTP ${res.statusCode}: ${data}`
          });
        }
      });
    });

    req.on('error', (error) => {
      resolve({
        success: false,
        error: error.message
      });
    });

    req.write(postData);
    req.end();
  });
}

/**
 * 检查Ollama支持的模型功能
 */
async function checkModelCapabilities() {
  console.log('\n🔍 检查模型功能');
  console.log('================================');
  
  // 检查模型列表
  const models = await getModels();
  console.log('已安装模型:', models.map(m => m.name).join(', '));
  
  // 检查llava模型详情
  const llavaModel = models.find(m => m.name.includes('llava'));
  if (llavaModel) {
    console.log('LLaVA模型详情:', {
      name: llavaModel.name,
      size: llavaModel.size,
      modified: llavaModel.modified_at
    });
  }
}

async function getModels() {
  return new Promise((resolve) => {
    const req = http.get(`${OLLAMA_BASE_URL}/api/tags`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve(jsonData.models || []);
        } catch (error) {
          resolve([]);
        }
      });
    });
    
    req.on('error', () => resolve([]));
  });
}

/**
 * 主函数
 */
async function main() {
  console.log('🔧 测试Ollama API格式');
  console.log('================================');
  
  await checkModelCapabilities();
  await testDifferentFormats();
  
  console.log('\n💡 建议:');
  console.log('1. 如果所有格式都失败，可能需要更新Ollama版本');
  console.log('2. 如果某个格式成功，我们就在应用中使用该格式');
  console.log('3. 检查Ollama日志获取更多错误信息');
}

// 运行测试
main().catch(console.error);





