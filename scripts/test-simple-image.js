#!/usr/bin/env node

/**
 * 使用简单图片测试多模态功能
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * 创建一个简单的1x1像素PNG图片
 */
function createSimplePNG() {
  // 1x1像素的PNG图片的base64数据
  const pngData = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 pixel
    0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, // bit depth, color type, etc.
    0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, 0x54, // IDAT chunk
    0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, // image data
    0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82 // IEND chunk
  ]);
  
  return pngData.toString('base64');
}

/**
 * 测试不同的请求格式
 */
async function testDifferentFormats() {
  console.log('🧪 测试不同的多模态请求格式');
  console.log('================================');
  
  const base64 = createSimplePNG();
  console.log('✅ 创建简单PNG图片，base64长度:', base64.length);
  
  // 格式1: 使用image字段
  console.log('\n📤 测试格式1: image字段');
  await testFormat1(base64);
  
  // 格式2: 使用images数组
  console.log('\n📤 测试格式2: images数组');
  await testFormat2(base64);
  
  // 格式3: 在prompt中嵌入图片
  console.log('\n📤 测试格式3: prompt中嵌入图片');
  await testFormat3(base64);
}

async function testFormat1(base64) {
  const requestBody = {
    model: 'llava:7b',
    prompt: '请描述这张图片',
    image: `data:image/png;base64,${base64}`,
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式1结果:', result.success ? '✅ 成功' : '❌ 失败');
  if (result.success) {
    console.log('响应:', result.response.substring(0, 100) + '...');
  } else {
    console.log('错误:', result.error);
  }
}

async function testFormat2(base64) {
  const requestBody = {
    model: 'llava:7b',
    prompt: '请描述这张图片',
    images: [`data:image/png;base64,${base64}`],
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式2结果:', result.success ? '✅ 成功' : '❌ 失败');
  if (result.success) {
    console.log('响应:', result.response.substring(0, 100) + '...');
  } else {
    console.log('错误:', result.error);
  }
}

async function testFormat3(base64) {
  const requestBody = {
    model: 'llava:7b',
    prompt: `请描述这张图片: data:image/png;base64,${base64}`,
    stream: false
  };
  
  const result = await sendRequest(requestBody);
  console.log('格式3结果:', result.success ? '✅ 成功' : '❌ 失败');
  if (result.success) {
    console.log('响应:', result.response.substring(0, 100) + '...');
  } else {
    console.log('错误:', result.error);
  }
}

/**
 * 发送HTTP请求
 */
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
 * 主函数
 */
async function main() {
  console.log('🔧 测试简单图片的多模态功能');
  console.log('================================');
  
  await testDifferentFormats();
  
  console.log('\n💡 结论:');
  console.log('如果所有格式都失败，可能需要:');
  console.log('1. 更新Ollama到最新版本');
  console.log('2. 重新安装llava模型');
  console.log('3. 检查Ollama配置');
}

// 运行测试
main().catch(console.error);
