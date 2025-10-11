# 启动脚本说明

## 🚀 快速启动命令

### 推荐使用
```bash
npm start
# 或者
npm run dev:smart
```
**智能启动**：自动检查 LLM 服务状态，如果已运行则只启动开发环境，否则启动完整环境。

### 其他启动选项

#### 1. 完整环境启动
```bash
npm run start:all
# 或者
npm run dev:full
```
**强制启动所有服务**：LLM 服务 + Vite 开发服务器 + Electron 应用

#### 2. 仅开发环境
```bash
npm run dev
```
**仅启动开发环境**：Vite 开发服务器 + Electron 应用（需要 LLM 服务已运行）

#### 3. 分层启动
```bash
npm run dev:with-llm
```
**分层启动**：先启动 LLM 服务，再启动开发环境

## 🛠️ 手动启动脚本

### Windows 批处理
```cmd
scripts\start-all.bat
```

### PowerShell
```powershell
.\scripts\start-all.ps1
```

## 📋 服务说明

| 服务 | 端口 | 说明 |
|------|------|------|
| Vite 开发服务器 | 5173 | 前端开发服务器 |
| Electron 应用 | - | 桌面应用窗口 |
| Ollama LLM 服务 | 11434 | 本地 LLM 服务 |

## 🔧 故障排除

### 如果 LLM 服务启动失败
1. 确保 Ollama 已安装
2. 运行 `npm run llm:install` 安装模型
3. 运行 `npm run llm:status` 检查服务状态

### 如果端口冲突
1. 检查端口 5173 和 11434 是否被占用
2. 运行 `npm run dev:simple` 尝试简单启动
3. 重启终端并重新运行

### 如果应用无法启动
1. 确保所有依赖已安装：`npm install`
2. 重新构建 Electron：`npm run build:electron`
3. 检查 Node.js 版本兼容性

## 🎯 开发工作流

1. **首次启动**：`npm start`
2. **日常开发**：`npm run dev`（如果 LLM 已运行）
3. **重启服务**：`npm run llm:restart` 然后 `npm run dev`
4. **停止所有**：Ctrl+C 或关闭终端

## 📝 注意事项

- 首次运行需要下载 LLM 模型，可能需要较长时间
- 确保有足够的磁盘空间存储模型文件
- 建议在稳定的网络环境下进行首次安装
