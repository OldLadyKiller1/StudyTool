#!/usr/bin/env node

/**
 * 使用111.png测试多模态功能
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
 * 测试多模态请求
 */
async function testMultimodalWith111Png() {
  console.log('🧪 使用111.png测试多模态功能');
  console.log('================================');
  
  // 检查图片文件是否存在
  const imagePath = path.join(process.cwd(), '111.png');
  if (!fs.existsSync(imagePath)) {
    console.log('❌ 图片文件不存在:', imagePath);
    console.log('请确保111.png文件在当前目录下');
    return;
  }
  
  console.log('✅ 找到图片文件:', imagePath);
  
  // 获取文件信息
  const stats = fs.statSync(imagePath);
  console.log('📏 文件大小:', stats.size, 'bytes');
  
  // 转换为base64
  const base64 = imageToBase64(imagePath);
  if (!base64) {
    console.log('❌ 图片转换失败');
    return;
  }
  
  console.log('✅ Base64转换成功，长度:', base64.length);
  console.log('📝 Base64前50字符:', base64.substring(0, 50) + '...');
  
  // 检测图片格式
  let imageFormat = 'image/png';
  if (base64.startsWith('/9j/4AAQ')) {
    imageFormat = 'image/jpeg';
  } else if (base64.startsWith('iVBORw0KGgo')) {
    imageFormat = 'image/png';
  }
  
  console.log('🔍 检测到的图片格式:', imageFormat);
  
  // 构建多模态请求
  const requestBody = {
    model: 'llava:7b',
    prompt: '请详细描述这张图片的内容，包括所有可见的元素、颜色、文字、形状等。请尽可能详细地分析图片。',
    image: `data:${imageFormat};base64,${base64}`,
    stream: false,
    options: {
      temperature: 0.7,
      num_predict: 1000,
      top_p: 0.9,
      repeat_penalty: 1.1
    }
  };
  
  console.log('\n📤 发送多模态请求...');
  console.log('请求详情:', {
    model: requestBody.model,
    prompt: requestBody.prompt,
    hasImage: !!requestBody.image,
    imageFormat: requestBody.image ? requestBody.image.substring(0, 50) + '...' : 'none',
    options: requestBody.options
  });
  
  // 发送请求
  const result = await sendRequest(requestBody);
  
  console.log('\n📊 测试结果:');
  console.log('================================');
  
  if (result.success) {
    console.log('✅ 多模态请求成功！');
    console.log('📝 模型响应:');
    console.log('--------------------------------');
    console.log(result.response);
    console.log('--------------------------------');
    
    // 分析响应质量
    analyzeResponse(result.response);
  } else {
    console.log('❌ 多模态请求失败');
    console.log('错误:', result.error);
    if (result.rawResponse) {
      console.log('原始响应:', result.rawResponse);
    }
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
              response: jsonData.response,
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
 * 分析响应质量
 */
function analyzeResponse(response) {
  console.log('\n🔍 响应质量分析:');
  console.log('================================');
  
  const responseLength = response.length;
  console.log('📏 响应长度:', responseLength, '字符');
  
  // 检查是否包含图片描述关键词
  const keywords = ['图片', '图像', '看到', '显示', '包含', '颜色', '形状', '文字', '内容'];
  const foundKeywords = keywords.filter(keyword => response.includes(keyword));
  console.log('🔍 找到的描述关键词:', foundKeywords.length > 0 ? foundKeywords.join(', ') : '无');
  
  // 检查响应是否详细
  if (responseLength > 100) {
    console.log('✅ 响应详细程度: 良好');
  } else if (responseLength > 50) {
    console.log('⚠️  响应详细程度: 一般');
  } else {
    console.log('❌ 响应详细程度: 不足');
  }
  
  // 检查是否包含具体描述
  const hasSpecificDescription = /[0-9]|颜色|形状|文字|物体|人物|场景/.test(response);
  console.log('🎯 包含具体描述:', hasSpecificDescription ? '是' : '否');
  
  // 检查是否识别成功
  const isSuccessful = responseLength > 50 && (foundKeywords.length > 0 || hasSpecificDescription);
  console.log('🎉 图片识别结果:', isSuccessful ? '成功' : '可能失败');
  
  if (isSuccessful) {
    console.log('\n💡 结论: 图片识别功能正常工作！');
    console.log('   现在可以在应用中正常使用图片上传和识别功能了。');
  } else {
    console.log('\n⚠️  结论: 图片识别可能还有问题');
    console.log('   建议检查模型配置或图片质量。');
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🔧 使用111.png测试图片识别功能');
  console.log('================================');
  
  await testMultimodalWith111Png();
  
  console.log('\n📋 测试完成');
  console.log('如果测试成功，说明图片识别功能已修复');
  console.log('如果测试失败，请检查Ollama服务和模型配置');
}

// 运行测试
main().catch(console.error);
