#!/usr/bin/env node
/**
 * test-frontend-image.js
 * 测试前端应用中的图像处理功能
 * Usage: node test-frontend-image.js
 */

import { readFile } from 'fs/promises';
import { processImagesForMultimodal } from '../src/utils/imageUtils.js';

// 模拟File对象
class MockFile {
  constructor(name, type, content) {
    this.name = name;
    this.type = type;
    this.size = content.length;
    this.content = content;
  }
  
  // 模拟FileReader.readAsDataURL的行为
  async readAsDataURL() {
    return new Promise((resolve) => {
      const base64 = Buffer.from(this.content).toString('base64');
      resolve(`data:${this.type};base64,${base64}`);
    });
  }
}

// 模拟FileReader
global.FileReader = class {
  constructor() {
    this.result = null;
    this.onload = null;
    this.onerror = null;
  }
  
  readAsDataURL(file) {
    setTimeout(() => {
      const base64 = Buffer.from(file.content).toString('base64');
      this.result = `data:${file.type};base64,${base64}`;
      if (this.onload) this.onload();
    }, 0);
  }
};

// 模拟URL.createObjectURL
global.URL = {
  createObjectURL: (file) => `blob:mock-url-${file.name}`,
  revokeObjectURL: (url) => {}
};

async function testFrontendImageProcessing() {
  try {
    console.log('🚀 开始测试前端图像处理功能...\n');
    
    // 读取测试图片
    const imageBuffer = await readFile('./111.png');
    console.log('✅ 读取测试图片成功，大小:', imageBuffer.length, 'bytes');
    
    // 创建模拟的File对象
    const mockFile = new MockFile('test.png', 'image/png', imageBuffer);
    console.log('📁 创建模拟File对象:', mockFile.name, mockFile.type);
    
    // 测试图像处理函数
    console.log('\n📝 开始处理图像...');
    const processedImages = await processImagesForMultimodal([mockFile]);
    console.log('✅ 图像处理完成，处理了', processedImages.length, '张图片');
    
    if (processedImages.length > 0) {
      console.log('📊 第一张图片的base64长度:', processedImages[0].length);
      console.log('📊 第一张图片的base64预览:', processedImages[0].substring(0, 50) + '...');
      
      // 验证base64格式
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      if (base64Regex.test(processedImages[0])) {
        console.log('✅ Base64格式验证通过');
      } else {
        console.log('❌ Base64格式验证失败');
      }
    } else {
      console.log('❌ 没有处理任何图片');
    }
    
    console.log('\n🎉 前端图像处理功能测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    process.exit(1);
  }
}

testFrontendImageProcessing();
