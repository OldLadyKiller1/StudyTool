#!/usr/bin/env node

/**
 * 调试base64数据
 */

import fs from 'fs';
import path from 'path';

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
 * 验证base64数据
 */
function validateBase64(base64) {
  console.log('🔍 Base64验证:');
  console.log('长度:', base64.length);
  console.log('前20字符:', base64.substring(0, 20));
  console.log('后20字符:', base64.substring(base64.length - 20));
  
  // 检查base64格式
  const isValid = /^[A-Za-z0-9+/]*={0,2}$/.test(base64);
  console.log('格式有效:', isValid ? '是' : '否');
  
  // 检查图片类型
  if (base64.startsWith('/9j/4AAQ')) {
    console.log('图片类型: JPEG');
  } else if (base64.startsWith('iVBORw0KGgo')) {
    console.log('图片类型: PNG');
  } else if (base64.startsWith('R0lGOD')) {
    console.log('图片类型: GIF');
  } else {
    console.log('图片类型: 未知');
  }
  
  return isValid;
}

/**
 * 测试不同的base64格式
 */
function testDifferentFormats(base64) {
  console.log('\n🧪 测试不同的base64格式:');
  console.log('================================');
  
  const formats = [
    { name: 'JPEG', prefix: 'data:image/jpeg;base64,' },
    { name: 'PNG', prefix: 'data:image/png;base64,' },
    { name: '无前缀', prefix: '' }
  ];
  
  formats.forEach(format => {
    const fullBase64 = format.prefix + base64;
    console.log(`\n${format.name}格式:`);
    console.log('长度:', fullBase64.length);
    console.log('前50字符:', fullBase64.substring(0, 50) + '...');
  });
}

/**
 * 主函数
 */
async function main() {
  console.log('🔧 调试base64数据');
  console.log('================================');
  
  const imagePath = path.join(process.cwd(), '111.png');
  if (!fs.existsSync(imagePath)) {
    console.log('❌ 图片文件不存在:', imagePath);
    return;
  }
  
  console.log('✅ 找到图片文件:', imagePath);
  
  const stats = fs.statSync(imagePath);
  console.log('📏 文件大小:', stats.size, 'bytes');
  
  const base64 = imageToBase64(imagePath);
  if (!base64) {
    console.log('❌ 图片转换失败');
    return;
  }
  
  console.log('✅ Base64转换成功');
  
  const isValid = validateBase64(base64);
  if (!isValid) {
    console.log('❌ Base64格式无效');
    return;
  }
  
  testDifferentFormats(base64);
  
  console.log('\n💡 建议:');
  console.log('1. 检查base64数据是否完整');
  console.log('2. 尝试不同的图片格式');
  console.log('3. 检查Ollama是否支持该图片类型');
}

// 运行调试
main().catch(console.error);
