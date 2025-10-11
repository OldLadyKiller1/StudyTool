#!/usr/bin/env node
/**
 * test-clear-chat.js
 * 测试清空聊天记录功能
 * Usage: node test-clear-chat.js
 */

console.log('🚀 测试清空聊天记录功能...\n');

// 模拟聊天记录状态
let messages = [
  { id: '1', type: 'user', content: '你好', timestamp: new Date().toISOString() },
  { id: '2', type: 'assistant', content: '你好！有什么可以帮助您的吗？', timestamp: new Date().toISOString() },
  { id: '3', type: 'user', content: '请分析这张图片', timestamp: new Date().toISOString() },
  { id: '4', type: 'assistant', content: '由于您没有提供具体的图片或链接...', timestamp: new Date().toISOString() },
];

let attachedFiles = [
  { name: 'test.png', type: 'image/png', size: 1024 },
  { name: 'document.pdf', type: 'application/pdf', size: 2048 }
];

let previewUrls = {
  'test.png': 'blob:mock-url-test.png'
};

console.log('📝 当前聊天记录:');
console.log(`- 消息数量: ${messages.length}`);
console.log(`- 附件数量: ${attachedFiles.length}`);
console.log(`- 预览URL数量: ${Object.keys(previewUrls).length}`);

// 模拟清空功能
function handleClearMessages() {
  console.log('\n🗑️ 执行清空操作...');
  
  // 清空消息
  messages = [];
  console.log('✅ 消息已清空');
  
  // 清空附件
  attachedFiles = [];
  console.log('✅ 附件已清空');
  
  // 清理预览URL
  Object.values(previewUrls).forEach(url => {
    console.log(`🗑️ 清理预览URL: ${url}`);
  });
  previewUrls = {};
  console.log('✅ 预览URL已清理');
  
  console.log('🎉 聊天记录清空完成！');
}

// 执行清空
handleClearMessages();

console.log('\n📊 清空后的状态:');
console.log(`- 消息数量: ${messages.length}`);
console.log(`- 附件数量: ${attachedFiles.length}`);
console.log(`- 预览URL数量: ${Object.keys(previewUrls).length}`);

console.log('\n✅ 清空功能测试完成！');
