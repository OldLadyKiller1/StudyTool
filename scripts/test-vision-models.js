#!/usr/bin/env node

/**
 * 测试视觉模型功能
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const http = require('http');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OLLAMA_BASE_URL = 'http://localhost:11434';

// 测试用的图片（base64编码的小图片）
const TEST_IMAGE_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

/**
 * 检查Ollama服务是否运行
 */
async function checkOllamaService() {
  return new Promise((resolve) => {
    const req = http.get(`${OLLAMA_BASE_URL}/api/tags`, (res) => {
      if (res.statusCode === 200) {
        console.log('✅ Ollama服务正在运行');
        resolve(true);
      } else {
        console.log('❌ Ollama服务响应异常');
        resolve(false);
      }
    });
    
    req.on('error', (error) => {
      console.log('❌ 无法连接到Ollama服务:', error.message);
      resolve(false);
    });
    
    req.setTimeout(5000, () => {
      console.log('❌ 连接超时');
      resolve(false);
    });
  });
}

/**
 * 获取已安装的模型列表
 */
async function getInstalledModels() {
  return new Promise((resolve) => {
    const req = http.get(`${OLLAMA_BASE_URL}/api/tags`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve(jsonData.models || []);
        } catch (error) {
          console.error('❌ 无法解析模型列表:', error.message);
          resolve([]);
        }
      });
    });
    
    req.on('error', (error) => {
      console.error('❌ 无法获取模型列表:', error.message);
      resolve([]);
    });
  });
}

/**
 * 测试单个视觉模型
 */
async function testVisionModel(modelName) {
  console.log(`\n🧪 测试模型: ${modelName}`);
  console.log('================================');
  
  try {
    // 构建多模态请求
    const requestBody = {
      model: modelName,
      prompt: `请分析这张图片: data:image/png;base64,${TEST_IMAGE_BASE64}\n\n请详细描述图片内容。`,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        num_predict: 500,
        repeat_penalty: 1.1,
      },
    };

    console.log('📤 发送多模态请求...');
    const startTime = Date.now();
    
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
          const endTime = Date.now();
          const processingTime = endTime - startTime;
          
          if (res.statusCode === 200) {
            try {
              const jsonData = JSON.parse(data);
              console.log(`✅ 模型 ${modelName} 测试成功`);
              console.log(`⏱️  处理时间: ${processingTime}ms`);
              console.log(`📝 响应内容: ${jsonData.response.substring(0, 200)}...`);
              resolve({ success: true, response: jsonData.response, processingTime });
            } catch (error) {
              console.log(`❌ 模型 ${modelName} 响应解析失败`);
              resolve({ success: false, error: '响应解析失败' });
            }
          } else {
            console.log(`❌ 模型 ${modelName} 测试失败`);
            console.log(`📋 错误信息: ${res.statusCode} ${data}`);
            resolve({ success: false, error: data });
          }
        });
      });

      req.on('error', (error) => {
        console.log(`❌ 模型 ${modelName} 请求失败:`, error.message);
        resolve({ success: false, error: error.message });
      });

      req.write(postData);
      req.end();
    });
  } catch (error) {
    console.log(`❌ 模型 ${modelName} 测试出错:`, error.message);
    return { success: false, error: error.message };
  }
}

/**
 * 测试图片上传和处理
 */
async function testImageProcessing() {
  console.log('\n🖼️  测试图片处理功能');
  console.log('================================');
  
  try {
    // 创建一个测试图片文件
    const testImageBuffer = Buffer.from(TEST_IMAGE_BASE64, 'base64');
    const testImagePath = path.join(__dirname, 'test-image.png');
    fs.writeFileSync(testImagePath, testImageBuffer);
    
    console.log(`✅ 测试图片已创建: ${testImagePath}`);
    console.log(`📏 图片大小: ${testImageBuffer.length} bytes`);
    
    // 清理测试文件
    fs.unlinkSync(testImagePath);
    console.log('🧹 测试文件已清理');
    
    return true;
  } catch (error) {
    console.log(`❌ 图片处理测试失败:`, error.message);
    return false;
  }
}

/**
 * 显示使用建议
 */
function showUsageSuggestions(results) {
  console.log('\n💡 使用建议');
  console.log('================================');
  
  const successfulModels = results.filter(r => r.success);
  const failedModels = results.filter(r => !r.success);
  
  if (successfulModels.length > 0) {
    console.log('✅ 可用的视觉模型:');
    successfulModels.forEach(({ model, processingTime }) => {
      console.log(`  - ${model} (处理时间: ${processingTime}ms)`);
    });
    
    console.log('\n🔧 推荐配置:');
    console.log('  1. 在应用设置中选择一个可用的视觉模型');
    console.log('  2. 确保上传的图片格式为 JPEG、PNG、GIF 或 WebP');
    console.log('  3. 图片大小建议不超过 5MB');
    console.log('  4. 如果识别不准确，可以尝试不同的模型');
  }
  
  if (failedModels.length > 0) {
    console.log('\n❌ 有问题的模型:');
    failedModels.forEach(({ model, error }) => {
      console.log(`  - ${model}: ${error}`);
    });
    
    console.log('\n🛠️  故障排除:');
    console.log('  1. 确保模型已正确安装: ollama pull <model-name>');
    console.log('  2. 检查模型是否支持多模态功能');
    console.log('  3. 查看Ollama日志获取详细错误信息');
    console.log('  4. 尝试重启Ollama服务');
  }
}

/**
 * 主函数
 */
async function main() {
  console.log('🔍 视觉模型测试工具');
  console.log('================================');
  
  // 检查Ollama服务
  const isServiceRunning = await checkOllamaService();
  if (!isServiceRunning) {
    console.log('\n❌ 请先启动Ollama服务: ollama serve');
    process.exit(1);
  }
  
  // 获取已安装的模型
  const installedModels = await getInstalledModels();
  console.log(`\n📋 已安装模型: ${installedModels.map(m => m.name).join(', ')}`);
  
  // 测试图片处理
  await testImageProcessing();
  
  // 测试视觉模型
  const visionModels = ['llava:7b', 'llava', 'bakllava:7b', 'bakllava', 'qwen-vl:7b', 'qwen-vl'];
  const installedModelNames = installedModels.map(m => m.name);
  
  const results = [];
  for (const model of visionModels) {
    if (installedModelNames.includes(model)) {
      const result = await testVisionModel(model);
      results.push({ model, ...result });
    } else {
      console.log(`⏭️  模型 ${model} 未安装，跳过测试`);
      results.push({ model, success: false, error: '模型未安装' });
    }
  }
  
  // 显示结果和建议
  showUsageSuggestions(results);
  
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log(`\n🎉 测试完成: ${successCount}/${totalCount} 个模型测试成功`);
  
  if (successCount === 0) {
    console.log('\n⚠️  没有可用的视觉模型，请安装至少一个视觉模型');
    console.log('   推荐命令: ollama pull llava:7b');
    process.exit(1);
  }
}

// 运行测试
console.log('开始运行测试脚本...');
main().catch((error) => {
  console.error('测试过程中发生错误:', error);
  process.exit(1);
});

export { testVisionModel, checkOllamaService, getInstalledModels };
