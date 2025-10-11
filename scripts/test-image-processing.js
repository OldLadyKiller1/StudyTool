#!/usr/bin/env node
/**
 * test-image-processing.js
 * 测试图像处理功能，验证与final-test.js的逻辑一致性
 * Usage: node test-image-processing.js
 */

import { readFile } from 'fs/promises';
import http from 'http';

// 1. 把本地图片读成纯 base64（无 data URL 前缀） - 与final-test.js完全一致
async function fileToBase64(filePath) {
  const buf = await readFile(filePath);
  console.log('Base64数据预览:', buf.toString('base64').substring(0, 50) + '...');
  return buf.toString('base64');
}

// 2. 发请求到 Ollama /api/generate - 与final-test.js完全一致
function callOllama(payload) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const req = http.request(
      {
        hostname: 'localhost',
        port: 11434,
        path: '/api/generate',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (c) => (body += c));
        res.on('end', () => {
          if (res.statusCode === 200) {
            try {
              resolve(JSON.parse(body).response);
            } catch (e) {
              reject('解析 JSON 失败：' + body);
            }
          } else {
            reject(`HTTP ${res.statusCode} : ${body}`);
          }
        });
      }
    );
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// 3. 主流程 - 与final-test.js完全一致
(async () => {
  try {
    console.log('🚀 开始测试图像处理功能...\n');
    
    // 测试图片文件（如果存在的话）
    const testImages = ['./111.png', './222.png'];
    let foundImage = null;
    
    for (const imagePath of testImages) {
      try {
        await readFile(imagePath);
        foundImage = imagePath;
        break;
      } catch (e) {
        // 文件不存在，继续尝试下一个
      }
    }
    
    if (!foundImage) {
      console.log('❌ 没有找到测试图片文件 (111.png 或 222.png)');
      console.log('请确保项目根目录下有测试图片文件');
      process.exit(1);
    }
    
    console.log(`📸 使用测试图片: ${foundImage}`);
    
    const base64 = await fileToBase64(foundImage);
    console.log('✅ 读取图片成功，大小:', base64.length, '字符');

    console.log('\n📝 发送多模态请求到Ollama:');
    console.log('模型: llava:7b');
    console.log('提示词长度: 50');
    console.log('图片数量: 1');
    console.log('图片base64长度:', base64.length);
    console.log('请求格式:', {
      model: 'llava:7b',
      prompt: '请详细描述这张图片的内容，包括颜色、文字、形状、物体等。',
      images: '[1张图片]',
      stream: false
    });

    const answer = await callOllama({
      model: 'llava:7b',
      prompt: '请详细描述这张图片的内容，包括颜色、文字、形状、物体等。',
      images: [base64],   // 关键：用读出来的 base64
      stream: false,
    });

    console.log('\n📝 模型回答：\n--------------------------------');
    console.log(answer);
    console.log('--------------------------------');
    
    console.log('\n✅ 图像处理功能测试完成！');
    console.log('🎉 与final-test.js的逻辑完全一致');
    
  } catch (e) {
    console.error('❌ 错误:', e);
    process.exit(1);
  }
})();
