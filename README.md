# 学习助手

一款基于Electron + React + TypeScript开发的桌面学习助手应用，集成了语音识别、AI助手和本地数据存储功能。

## 功能特性

- 🎤 **语音识别**: 实时语音转文字，支持多种语言
- 🤖 **AI助手**: 集成Ollama本地LLM，提供学习建议和分析
- 📁 **文件管理**: 支持图片和音频文件上传
- 💾 **本地存储**: 使用IndexedDB存储所有数据，保护隐私
- 🎨 **现代UI**: 基于Material-UI的现代化界面
- ⚙️ **灵活配置**: 丰富的配置选项和权限管理

## 技术栈

- **前端**: React 18 + TypeScript + Material-UI
- **桌面应用**: Electron
- **状态管理**: Redux Toolkit
- **本地存储**: IndexedDB (idb)
- **语音识别**: Web Speech API
- **AI集成**: Ollama (本地部署)
- **构建工具**: Vite

## 安装和运行

### 环境要求

- Node.js 16+
- Ollama (用于AI功能)

### 安装依赖

```bash
npm install
```

### 设置Ollama

```bash
# 安装Ollama (如果未安装)
# 访问: https://ollama.ai/download

# 设置Ollama
npm run setup:ollama
```

### 开发模式

```bash
# 启动开发服务器
npm run dev
```

### 构建应用

```bash
# 构建应用
npm run build
```

## 使用说明

### 基本功能

1. **开始新学习**: 点击"开始新学习"按钮创建新的学习记录
2. **语音识别**: 使用麦克风进行实时语音转文字
3. **文件上传**: 上传图片和音频文件
4. **AI助手**: 与AI助手对话获取学习建议
5. **历史记录**: 查看和管理过往的学习记录

### 配置选项

- **主题设置**: 支持浅色/深色主题
- **语言设置**: 支持中文和英文
- **音频设置**: 配置语音识别参数
- **LLM设置**: 配置AI模型参数
- **存储设置**: 管理数据存储选项
- **权限管理**: 控制各种功能权限

### 数据管理

- **导出数据**: 将所有数据导出为JSON文件
- **导入数据**: 从JSON文件导入数据
- **清除数据**: 删除所有本地数据

## 项目结构

```
interview-assistant/
├── electron/                 # Electron配置
│   ├── main.ts               # 主进程代码
│   └── preload.ts            # 预加载脚本
├── public/                   # 静态资源
├── src/
│   ├── components/           # React组件
│   │   ├── common/           # 通用组件
│   │   ├── layout/           # 布局组件
│   │   ├── media/            # 媒体处理组件
│   │   └── llm/              # LLM相关组件
│   ├── pages/                # 页面组件
│   ├── services/             # 服务层
│   │   ├── storage/          # 存储服务
│   │   ├── media/            # 媒体服务
│   │   ├── audio/            # 音频服务
│   │   └── llm/              # LLM服务
│   ├── store/                # Redux状态管理
│   ├── types/                # TypeScript类型定义
│   ├── hooks/                # 自定义Hooks
│   └── utils/                # 工具函数
├── scripts/                  # 构建脚本
├── ollama/                   # Ollama配置
└── package.json
```

## 开发指南

### 添加新功能

1. 在`src/types/`中定义相关类型
2. 在`src/services/`中实现业务逻辑
3. 在`src/store/slices/`中添加状态管理
4. 在`src/components/`中创建UI组件
5. 在`src/pages/`中集成页面

### 代码规范

- 使用TypeScript进行类型检查
- 遵循React Hooks最佳实践
- 使用Material-UI组件库
- 保持代码简洁和可读性

## 常见问题

### Q: 语音识别不工作？
A: 请确保浏览器支持Web Speech API，并授予麦克风权限。

### Q: AI助手无法连接？
A: 请确保Ollama服务正在运行，并已下载相应的模型。

### Q: 如何备份数据？
A: 使用设置页面的"导出数据"功能将数据导出为JSON文件。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 更新日志

### v1.0.0
- 初始版本发布
- 基础学习记录功能
- 语音识别集成
- AI助手功能
- 本地数据存储
