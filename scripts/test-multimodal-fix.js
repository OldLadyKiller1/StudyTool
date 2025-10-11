#!/usr/bin/env node

/**
 * 测试修复后的多模态请求
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');

const OLLAMA_BASE_URL = 'http://localhost:11434';

// 测试用的图片（1x1像素的PNG图片）
const TEST_IMAGE_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// 验证base64数据
console.log('Base64长度:', TEST_IMAGE_BASE64.length);
console.log('Base64前50字符:', TEST_IMAGE_BASE64.substring(0, 50));
console.log('Base64是否有效:', /^[A-Za-z0-9+/]*={0,2}$/.test(TEST_IMAGE_BASE64));

/**
 * 测试修复后的多模态请求格式
 */
async function testMultimodalRequest() {
  console.log('🧪 测试修复后的多模态请求格式');
  console.log('================================');
  
  const requestBody = {
    model: 'llava:7b',
    prompt: '请详细描述这张图片的内容，包括颜色、形状、文字等所有可见元素。',
    images: [`data:image/png;base64,${TEST_IMAGE_BASE64}`],
    stream: false,
    options: {
      temperature: 0.7,
      num_predict: 500,
      top_p: 0.9,
      repeat_penalty: 1.1
    }
  };

  console.log('📤 发送多模态请求...');
  console.log('请求格式:', {
    model: requestBody.model,
    prompt: requestBody.prompt,
    imagesCount: requestBody.images.length,
    hasImagesArray: !!requestBody.images,
    imagePreview: requestBody.images[0].substring(0, 50) + '...'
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
 * 对比旧格式和新格式
 */
async function compareFormats() {
  console.log('\n🔄 对比旧格式和新格式');
  console.log('================================');
  
  console.log('❌ 旧格式（错误）:');
  console.log('{');
  console.log('  "model": "llava:7b",');
  console.log('  "prompt": "请分析这张图片: data:image/jpeg;base64,xxx\\n\\n请详细描述图片内容...",');
  console.log('  "stream": false');
  console.log('}');
  
  console.log('\n✅ 新格式（正确）:');
  console.log('{');
  console.log('  "model": "llava:7b",');
  console.log('  "prompt": "请详细描述图片内容...",');
  console.log('  "images": ["data:image/jpeg;base64,xxx"],');
  console.log('  "stream": false');
  console.log('}');
  
  console.log('\n关键区别:');
  console.log('- 图片数据现在放在独立的 images 数组中');
  console.log('- prompt 只包含文本指令，不包含图片数据');
  console.log('- 这符合 Ollama 官方 API 规范');
}

/**
 * 主函数
 */
async function main() {
  console.log('🔧 测试多模态请求修复');
  console.log('================================');
  
  // 对比格式
  await compareFormats();
  
  // 测试修复后的请求
  const result = await testMultimodalRequest();
  
  console.log('\n📊 测试结果:');
  console.log('================================');
  
  if (result.success) {
    console.log('✅ 多模态请求修复成功！');
    console.log('🎯 现在应该可以正常识别图片了');
    console.log('\n💡 下一步:');
    console.log('1. 重启应用');
    console.log('2. 上传图片测试');
    console.log('3. 查看浏览器控制台的调试信息');
  } else {
    console.log('❌ 多模态请求仍有问题');
    console.log('错误:', result.error);
    if (result.rawResponse) {
      console.log('原始响应:', result.rawResponse);
    }
  }
}

// 运行测试
main().catch(console.error);
