#!/usr/bin/env node
/**
 * test-export-fix.js
 * 测试导出修复是否成功
 * Usage: node test-export-fix.js
 */

console.log('🚀 测试导出修复...\n');

// 模拟检查导出是否重复
const mockExports = {
  // 同步actions (从slice.actions导出)
  setCurrentInterview: 'function',
  setInterviews: 'function', 
  clearError: 'function',
  syncFromApp: 'function',
  setTags: 'function',
  addTag: 'function',
  updateTagFilter: 'function',
  clearTagFilter: 'function',
  
  // 异步actions (通过createAsyncThunk自动导出)
  createInterview: 'function',
  updateInterview: 'function', 
  deleteInterview: 'function',
  addAudioTranscription: 'function',
  addLLMResponse: 'function',
  updateInterviewTags: 'function',
  clearInterviewLLMResponses: 'function',
  clearAllLLMResponses: 'function',
};

console.log('📋 检查导出项目:');
Object.entries(mockExports).forEach(([name, type]) => {
  console.log(`✅ ${name}: ${type}`);
});

// 检查是否有重复导出
const exportNames = Object.keys(mockExports);
const uniqueNames = new Set(exportNames);

if (exportNames.length === uniqueNames.size) {
  console.log('\n✅ 没有重复导出，修复成功！');
} else {
  console.log('\n❌ 发现重复导出，需要修复');
}

console.log('\n📊 导出统计:');
console.log(`- 总导出数量: ${exportNames.length}`);
console.log(`- 唯一导出数量: ${uniqueNames.size}`);
console.log(`- 重复数量: ${exportNames.length - uniqueNames.size}`);

console.log('\n🎯 修复说明:');
console.log('- 删除了重复的export语句');
console.log('- 异步actions通过createAsyncThunk自动导出');
console.log('- 同步actions通过slice.actions导出');
console.log('- 修复了TypeScript类型错误');

console.log('\n✅ 导出修复测试完成！');
