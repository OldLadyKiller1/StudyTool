#!/usr/bin/env node

/**
 * 测试最终修复的图片识别功能
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');
import fs from 'fs';

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * 创建一个简单的测试图片
 */
function createTestImage() {
  // 创建一个1x1像素的PNG图片的base64数据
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
 * 测试修复后的多模态请求
 */
async function testFixedMultimodalRequest() {
  console.log('🧪 测试修复后的多模态请求');
  console.log('================================');
  
  const testImageBase64 = createTestImage();
  console.log('测试图片base64长度:', testImageBase64.length);
  console.log('测试图片base64前20字符:', testImageBase64.substring(0, 20));
  
  const requestBody = {
    model: 'llava:7b',
    prompt: '请描述这张图片的内容。',
    images: [`${testImageBase64}`],
    stream: false,
    options: {
      temperature: 0.7,
      num_predict: 200,
      top_p: 0.9,
      repeat_penalty: 1.1
    }
  };

  console.log('\n📤 发送多模态请求...');
  console.log('请求格式:', {
    model: requestBody.model,
    prompt: requestBody.prompt,
    imagesCount: requestBody.images.length,
    imageMimeType: requestBody.images[0].substring(0, 20) + '...'
  });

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
            console.log('✅ 多模态请求成功！');
            console.log('📝 响应内容:', jsonData.response);
            resolve({
              success: true,
              response: jsonData.response,
              statusCode: res.statusCode
            });
          } catch (error) {
            console.log('❌ 响应解析失败:', error.message);
            console.log('原始响应:', data);
            resolve({
              success: false,
              error: '响应解析失败',
              rawResponse: data
            });
          }
        } else {
          console.log('❌ 请求失败');
          console.log('状态码:', res.statusCode);
          console.log('响应:', data);
          resolve({
            success: false,
            error: `HTTP ${res.statusCode}`,
            rawResponse: data
          });
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ 请求错误:', error.message);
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
  console.log('🔧 测试最终修复的图片识别功能');
  console.log('================================');
  
  const result = await testFixedMultimodalRequest();
  
  console.log('\n📊 测试结果:');
  console.log('================================');
  
  if (result.success) {
    console.log('✅ 图片识别功能修复成功！');
    console.log('🎯 现在应该可以正常识别图片了');
    console.log('\n💡 下一步:');
    console.log('1. 重启应用 (如果还在运行)');
    console.log('2. 在应用中上传真实图片测试');
    console.log('3. 查看浏览器控制台的调试信息');
  } else {
    console.log('❌ 图片识别功能仍有问题');
    console.log('错误:', result.error);
    if (result.rawResponse) {
      console.log('原始响应:', result.rawResponse);
    }
    
    console.log('\n🛠️  可能的解决方案:');
    console.log('1. 检查Ollama服务是否正常运行');
    console.log('2. 确认llava:7b模型已正确安装');
    console.log('3. 检查图片格式是否支持');
  }
}

// 运行测试
main().catch(console.error);
