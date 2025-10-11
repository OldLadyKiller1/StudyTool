#!/usr/bin/env node
/**
 * test-clear-server-history.js
 * 测试清空服务器历史对话功能
 * Usage: node test-clear-server-history.js
 */

console.log('🚀 测试清空服务器历史对话功能...\n');

// 模拟学习记录数据
const mockInterviews = [
  {
    id: '1',
    title: '学习记录1',
    createdAt: '2024-01-01T00:00:00.000Z',
    llmResponses: [
      { id: '1', content: '这是第一个LLM响应', timestamp: '2024-01-01T01:00:00.000Z' },
      { id: '2', content: '这是第二个LLM响应', timestamp: '2024-01-01T02:00:00.000Z' }
    ]
  },
  {
    id: '2',
    title: '学习记录2',
    createdAt: '2024-01-02T00:00:00.000Z',
    llmResponses: [
      { id: '3', content: '这是第三个LLM响应', timestamp: '2024-01-02T01:00:00.000Z' }
    ]
  },
  {
    id: '3',
    title: '学习记录3',
    createdAt: '2024-01-03T00:00:00.000Z',
    llmResponses: []
  }
];

console.log('📝 清空前的学习记录状态:');
mockInterviews.forEach(interview => {
  console.log(`- ${interview.title}: ${interview.llmResponses.length} 个LLM响应`);
});

// 模拟清空单个学习记录的LLM响应
function clearInterviewLLMResponses(interviewId) {
  console.log(`\n🗑️ 清空学习记录 ${interviewId} 的LLM响应...`);
  
  const interview = mockInterviews.find(i => i.id === interviewId);
  if (interview) {
    const responseCount = interview.llmResponses.length;
    interview.llmResponses = [];
    interview.updatedAt = new Date().toISOString();
    console.log(`✅ 已清空 ${responseCount} 个LLM响应`);
    return true;
  } else {
    console.log('❌ 学习记录不存在');
    return false;
  }
}

// 模拟清空所有学习记录的LLM响应
function clearAllLLMResponses() {
  console.log('\n🗑️ 清空所有学习记录的LLM响应...');
  
  let totalCleared = 0;
  mockInterviews.forEach(interview => {
    const responseCount = interview.llmResponses.length;
    interview.llmResponses = [];
    interview.updatedAt = new Date().toISOString();
    totalCleared += responseCount;
  });
  
  console.log(`✅ 总共清空了 ${totalCleared} 个LLM响应`);
  return totalCleared;
}

// 测试清空单个学习记录
console.log('\n🧪 测试1: 清空单个学习记录');
clearInterviewLLMResponses('1');

console.log('\n📊 清空单个学习记录后的状态:');
mockInterviews.forEach(interview => {
  console.log(`- ${interview.title}: ${interview.llmResponses.length} 个LLM响应`);
});

// 重新添加一些数据用于测试清空所有
mockInterviews[0].llmResponses = [
  { id: '4', content: '重新添加的响应', timestamp: new Date().toISOString() }
];

console.log('\n📝 重新添加数据后的状态:');
mockInterviews.forEach(interview => {
  console.log(`- ${interview.title}: ${interview.llmResponses.length} 个LLM响应`);
});

// 测试清空所有学习记录
console.log('\n🧪 测试2: 清空所有学习记录');
clearAllLLMResponses();

console.log('\n📊 清空所有学习记录后的状态:');
mockInterviews.forEach(interview => {
  console.log(`- ${interview.title}: ${interview.llmResponses.length} 个LLM响应`);
});

console.log('\n✅ 清空服务器历史功能测试完成！');
console.log('\n📋 功能说明:');
console.log('- clearInterviewLLMResponses(interviewId): 清空指定学习记录的LLM响应');
console.log('- clearAllLLMResponses(): 清空所有学习记录的LLM响应');
console.log('- 清空操作会保留学习记录的基本信息，只清空LLM响应内容');
console.log('- 清空后会更新学习记录的updatedAt时间戳');
