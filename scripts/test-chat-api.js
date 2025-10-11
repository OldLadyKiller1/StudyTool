#!/usr/bin/env node

/**
 * 使用Ollama Chat API测试多模态功能
 */

import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');
import fs from 'fs';
import path from 'path';

const OLLAMA_BASE_URL = 'http://localhost:11434';

/**
 * 将图片文件转换为base64
 */
function imageToBase64(imagePath) {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64 = imageBuffer.toString('base64');
    return base64;
  } catch (error) {
    console.error('读取图片文件失败:', error.message);
    return null;
  }
}

/**
 * 测试Chat API
 */
async function testChatAPI() {
  console.log('🧪 使用Chat API测试多模态功能');
  console.log('================================');
  
  // 检查图片文件
  const imagePath = path.join(process.cwd(), '111.png');
  if (!fs.existsSync(imagePath)) {
    console.log('❌ 图片文件不存在:', imagePath);
    return;
  }
  
  console.log('✅ 找到图片文件:', imagePath);
  
  // 转换为base64
  const base64 = imageToBase64(imagePath);
  if (!base64) {
    console.log('❌ 图片转换失败');
    return;
  }
  
  console.log('✅ Base64转换成功，长度:', base64.length);
  
  // 检测图片格式
  let imageFormat = 'image/png';
  if (base64.startsWith('/9j/4AAQ')) {
    imageFormat = 'image/jpeg';
  } else if (base64.startsWith('iVBORw0KGgo')) {
    imageFormat = 'image/png';
  }
  
  console.log('🔍 检测到的图片格式:', imageFormat);
  
  // 使用Chat API格式
  const requestBody = {
    model: 'llava:7b',
    messages: [
      {
        role: 'user',
        content: '请详细描述这张图片的内容，包括所有可见的元素、颜色、文字、形状等。',
        images: [`data:${imageFormat};base64,${base64}`]
      }
    ],
    stream: false,
    options: {
      temperature: 0.7,
      num_predict: 1000
    }
  };
  
  console.log('\n📤 发送Chat API请求...');
  console.log('请求详情:', {
    model: requestBody.model,
    messagesCount: requestBody.messages.length,
    hasImages: !!requestBody.messages[0].images,
    imageFormat: requestBody.messages[0].images[0].substring(0, 50) + '...'
  });
  
  // 发送请求
  const result = await sendRequest(requestBody);
  
  console.log('\n📊 测试结果:');
  console.log('================================');
  
  if (result.success) {
    console.log('✅ Chat API请求成功！');
    console.log('📝 模型响应:');
    console.log('--------------------------------');
    console.log(result.response);
    console.log('--------------------------------');
  } else {
    console.log('❌ Chat API请求失败');
    console.log('错误:', result.error);
    if (result.rawResponse) {
      console.log('原始响应:', result.rawResponse);
    }
  }
}

/**
 * 测试Generate API（对比）
 */
async function testGenerateAPI() {
  console.log('\n🧪 使用Generate API测试多模态功能（对比）');
  console.log('================================');
  
  const imagePath = path.join(process.cwd(), '111.png');
  const base64 = imageToBase64(imagePath);
  
  if (!base64) return;
  
  // 检测图片格式
  let imageFormat = 'image/png';
  if (base64.startsWith('/9j/4AAQ')) {
    imageFormat = 'image/jpeg';
  }
  
  const requestBody = {
    model: 'llava:7b',
    prompt: '请详细描述这张图片的内容。',
    image: `data:${imageFormat};base64,${base64}`,
    stream: false,
    options: {
      temperature: 0.7,
      num_predict: 1000
    }
  };
  
  console.log('📤 发送Generate API请求...');
  
  const result = await sendRequest(requestBody, '/api/generate');
  
  if (result.success) {
    console.log('✅ Generate API请求成功！');
    console.log('📝 模型响应:');
    console.log('--------------------------------');
    console.log(result.response);
    console.log('--------------------------------');
  } else {
    console.log('❌ Generate API请求失败:', result.error);
    if (result.rawResponse) {
      console.log('原始响应:', result.rawResponse);
    }
  }
}

/**
 * 发送HTTP请求
 */
async function sendRequest(requestBody, endpoint = '/api/chat') {
  return new Promise((resolve) => {
    const postData = JSON.stringify(requestBody);
    const options = {
      hostname: 'localhost',
      port: 11434,
      path: endpoint,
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
              response: jsonData.message?.content || jsonData.response,
              statusCode: res.statusCode
            });
          } catch (error) {
            resolve({
              success: false,
              error: '响应解析失败: ' + error.message,
              rawResponse: data
            });
          }
        } else {
          resolve({
            success: false,
            error: `HTTP ${res.statusCode}`,
            rawResponse: data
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
  console.log('🔧 测试Ollama多模态API');
  console.log('================================');
  
  await testChatAPI();
  await testGenerateAPI();
  
  console.log('\n📋 测试完成');
  console.log('如果Chat API成功，我们可以在应用中使用Chat API');
  console.log('如果Generate API成功，我们继续使用Generate API');
}

// 运行测试
main().catch(console.error);
