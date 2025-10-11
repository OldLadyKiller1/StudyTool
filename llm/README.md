# 本地 LLM 部署指南

本目录包含学习助手的本地 LLM 部署配置和脚本。

## 支持的 LLM 服务

### 1. Ollama (推荐)
- 简单易用的本地 LLM 服务
- 支持多种开源模型
- 自动模型管理
- RESTful API 接口

### 2. 其他选项
- LM Studio
- GPT4All
- 自定义 API 服务

## 快速开始

### 安装 Ollama

#### Windows
```bash
# 下载并安装 Ollama
# 访问 https://ollama.ai/download 下载 Windows 版本
# 或使用 winget
winget install Ollama.Ollama
```

#### macOS
```bash
# 使用 Homebrew
brew install ollama

# 或下载安装包
# 访问 https://ollama.ai/download
```

#### Linux
```bash
# 使用官方安装脚本
curl -fsSL https://ollama.ai/install.sh | sh
```

### 启动服务

```bash
# 启动 Ollama 服务
ollama serve

# 在另一个终端中拉取模型
ollama pull llama2
ollama pull codellama
ollama pull mistral
```

### 使用脚本

```bash
# 启动本地 LLM 服务
npm run llm:start

# 停止本地 LLM 服务
npm run llm:stop

# 查看可用模型
npm run llm:list

# 安装推荐模型
npm run llm:install
```

## 推荐模型

### 1. Llama 2 (7B/13B)
- 通用对话模型
- 适合学习场景
- 资源需求适中

### 2. Code Llama (7B/13B)
- 代码相关学习
- 编程问题解答
- 技术学习助手

### 3. Mistral (7B)
- 轻量级模型
- 快速响应
- 资源需求较低

### 4. Qwen (7B/14B)
- 中文支持优秀
- 多语言能力
- 适合中文学习

## 配置说明

### 环境变量
```bash
# .env.local
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
OLLAMA_TIMEOUT=30000
```

### 模型配置
- 模型文件存储在 `~/.ollama/models/`
- 配置文件在 `llm/config/`
- 日志文件在 `llm/logs/`

## 性能优化

### 硬件要求
- **最低配置**: 8GB RAM, 4GB VRAM
- **推荐配置**: 16GB RAM, 8GB VRAM
- **最佳配置**: 32GB RAM, 16GB VRAM

### 优化建议
1. 使用 GPU 加速 (CUDA/ROCm)
2. 调整模型量化级别
3. 优化批处理大小
4. 启用模型缓存

## 故障排除

### 常见问题
1. **端口冲突**: 修改 Ollama 端口配置
2. **内存不足**: 使用更小的模型或增加内存
3. **模型下载失败**: 检查网络连接和存储空间
4. **API 连接失败**: 确认服务状态和端口配置

### 日志查看
```bash
# 查看 Ollama 日志
ollama logs

# 查看应用日志
npm run llm:logs
```

## 开发集成

### API 接口
```typescript
// 本地 LLM 服务接口
const llmService = {
  chat: async (messages: Message[]) => {
    // 调用本地 LLM API
  },
  stream: async (messages: Message[]) => {
    // 流式响应
  }
}
```

### 配置更新
```typescript
// 更新 LLM 配置
const config = {
  provider: 'ollama',
  baseUrl: 'http://localhost:11434',
  model: 'llama2',
  temperature: 0.7,
  maxTokens: 2048
}
```

## 安全注意事项

1. **本地部署**: 数据不会发送到外部服务
2. **模型安全**: 使用可信的开源模型
3. **网络安全**: 配置适当的防火墙规则
4. **数据隐私**: 确保敏感数据本地处理

## 更新和维护

### 模型更新
```bash
# 更新模型
ollama pull llama2:latest

# 删除旧模型
ollama rm llama2:old
```

### 服务更新
```bash
# 更新 Ollama
ollama update

# 重启服务
npm run llm:restart
```

## 支持

如有问题，请查看：
1. [Ollama 官方文档](https://ollama.ai/docs)
2. 项目 Issues
3. 社区论坛
