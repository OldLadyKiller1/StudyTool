#!/usr/bin/env node
/**
 * test-image-upload-debug.js
 * 测试图片上传调试功能
 * Usage: node test-image-upload-debug.js
 */

console.log('🚀 测试图片上传调试功能...\n');

// 模拟图片文件
const mockImageFile = {
  name: 'test.png',
  type: 'image/png',
  size: 1024,
  lastModified: Date.now()
};

// 模拟base64数据
const mockBase64Data = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

console.log('📋 模拟图片文件信息:');
console.log('- 文件名:', mockImageFile.name);
console.log('- 文件类型:', mockImageFile.type);
console.log('- 文件大小:', mockImageFile.size, 'bytes');
console.log('- 最后修改时间:', new Date(mockImageFile.lastModified).toISOString());

console.log('\n📊 模拟base64数据信息:');
console.log('- 数据长度:', mockBase64Data.length, '字符');
console.log('- 数据预览:', mockBase64Data.substring(0, 50) + '...');
console.log('- 是否为有效base64:', /^[A-Za-z0-9+/]+=*$/.test(mockBase64Data));

// 模拟Ollama请求格式
const mockOllamaRequest = {
  model: 'llava:7b',
  prompt: '请分析这些图片',
  images: [mockBase64Data],
  stream: false,
  options: {
    temperature: 0.7,
    top_p: 0.9,
    num_predict: 1000,
    repeat_penalty: 1.1
  }
};

console.log('\n📝 模拟Ollama请求格式:');
console.log('- 模型:', mockOllamaRequest.model);
console.log('- 提示词:', mockOllamaRequest.prompt);
console.log('- 图片数量:', mockOllamaRequest.images.length);
console.log('- 图片数据长度:', mockOllamaRequest.images[0].length);
console.log('- 流式模式:', mockOllamaRequest.stream);

console.log('\n🔍 调试信息格式:');
console.log('🖼️ 开始处理 X 张图片用于多模态分析');
console.log('📋 接收到的图片数据信息: [详细信息]');
console.log('✅ 图片数据验证完成，共 X 张图片');
console.log('📝 发送多模态请求到Ollama:');
console.log('模型: llava:7b');
console.log('提示词长度: XX');
console.log('图片数量: X');
console.log('图片base64长度: XXXX');

console.log('\n✅ 图片上传调试功能测试完成！');
console.log('\n📋 问题排查步骤:');
console.log('1. 检查LLMChat组件是否正确调用processImagesForMultimodal');
console.log('2. 检查processImagesForMultimodal是否返回正确的base64字符串数组');
console.log('3. 检查llmService.generateStreamResponse是否接收到正确的images参数');
console.log('4. 检查Ollama请求格式是否正确');
console.log('5. 检查Ollama服务是否正常运行');
