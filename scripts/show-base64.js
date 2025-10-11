#!/usr/bin/env node

/**
 * 显示111.png的完整base64数据
 */

import fs from 'fs';
import path from 'path';

/**
 * 主函数
 */
async function main() {
  console.log('🔍 111.png的Base64数据');
  console.log('================================');
  
  const imagePath = path.join(process.cwd(), '111.png');
  
  if (!fs.existsSync(imagePath)) {
    console.log('❌ 图片文件不存在:', imagePath);
    return;
  }
  
  console.log('✅ 找到图片文件:', imagePath);
  
  // 读取文件
  const imageBuffer = fs.readFileSync(imagePath);
  const base64 = imageBuffer.toString('base64');
  
  console.log('\n📊 文件信息:');
  console.log('文件大小:', imageBuffer.length, 'bytes');
  console.log('Base64长度:', base64.length, '字符');
  
  // 检测图片格式
  let imageFormat = 'unknown';
  if (base64.startsWith('/9j/4AAQ')) {
    imageFormat = 'JPEG';
  } else if (base64.startsWith('iVBORw0KGgo')) {
    imageFormat = 'PNG';
  } else if (base64.startsWith('R0lGOD')) {
    imageFormat = 'GIF';
  }
  
  console.log('检测到的格式:', imageFormat);
  
  console.log('\n📝 Base64数据:');
  console.log('前200字符:', base64.substring(0, 200));
  console.log('...');
  console.log('后200字符:', base64.substring(base64.length - 200));
  
  console.log('\n🔗 完整的data URL:');
  console.log(`data:image/${imageFormat.toLowerCase()};base64,${base64}`);
  
  console.log('\n💡 提示:');
  console.log('这个base64数据可以用于测试多模态功能');
  console.log('格式:', `data:image/${imageFormat.toLowerCase()};base64,${base64.substring(0, 50)}...`);
}

// 运行
main().catch(console.error);





