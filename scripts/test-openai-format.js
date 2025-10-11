#!/usr/bin/env node
/**
 * 测试OpenAI兼容格式的多模态请求
 */

import { readFile } from 'fs/promises';
import axios from 'axios';

// 读取图片并转换为base64
async function fileToBase64(filePath) {
  const buf = await readFile(filePath);
  return buf.toString('base64');
}

// 测试OpenAI兼容格式
async function testOpenAIFormat() {
  try {
    console.log('🔧 测试OpenAI兼容格式的多模态请求');
    console.log('================================');
    
    // 读取测试图片
    const base64 = await fileToBase64('./222.png');
    console.log('✅ 读取图片成功，base64长度:', base64.length);
    
    // 构建OpenAI兼容的请求
    const payload = {
      model: 'llava:7b',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: '这张图里有什么？请详细描述图片内容。' },
            {
              type: 'image_url',
              image_url: { 
                url: `data:image/jpeg;base64,${base64}` 
              }
            }
          ]
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    };
    
    console.log('📤 发送OpenAI兼容格式请求...');
    console.log('模型:', payload.model);
    console.log('消息数量:', payload.messages.length);
    console.log('内容类型:', payload.messages[0].content.map(c => c.type));
    
    const response = await axios.post('http://localhost:11434/v1/chat/completions', payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
    
    console.log('✅ 请求成功！');
    console.log('响应状态:', response.status);
    console.log('响应结构:', Object.keys(response.data));
    
    if (response.data.choices && response.data.choices[0]) {
      const content = response.data.choices[0].message.content;
      console.log('\n📝 模型回答：');
      console.log('--------------------------------');
      console.log(content);
      console.log('--------------------------------');
    } else {
      console.log('❌ 响应格式异常:', response.data);
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('HTTP状态:', error.response.status);
      console.error('错误详情:', error.response.data);
    }
  }
}

// 运行测试
testOpenAIFormat();





