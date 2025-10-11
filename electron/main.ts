import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

// 开发环境检测
const isDev = process.env.NODE_ENV === 'development'

/**
 * 创建主窗口
 */
function createMainWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    titleBarStyle: 'default',
    show: false,
    icon: join(__dirname, '../assets/icon.png'), // 应用图标
  })

  // 加载应用
  if (isDev) {
    loadDevServer(mainWindow)
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'))
  }

  // 窗口准备就绪后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    console.log('主窗口已显示')
  })

  // 处理窗口关闭
  mainWindow.on('closed', () => {
    app.quit()
  })

  // 处理加载错误
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('页面加载失败:', errorCode, errorDescription, validatedURL)
    if (isDev) {
      // 开发环境下显示错误信息
      mainWindow.loadURL(`data:text/html,
        <html>
          <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
            <h2 style="color: #d32f2f;">开发服务器连接失败</h2>
            <p>请确保 Vite 开发服务器正在运行：</p>
            <ul>
              <li>运行 <code>npm run dev:vite</code> 启动开发服务器</li>
              <li>或者运行 <code>npm run dev</code> 同时启动服务器和 Electron</li>
            </ul>
            <p>错误详情: ${errorDescription}</p>
            <button onclick="location.reload()" style="padding: 10px 20px; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer;">
              重试连接
            </button>
          </body>
        </html>
      `)
    }
  })
}

/**
 * 加载开发服务器
 */
async function loadDevServer(mainWindow: BrowserWindow): Promise<void> {
  const ports = [5173, 5174, 5175, 3000, 8080]
  const hosts = ['127.0.0.1', 'localhost']
  let connected = false

  for (const host of hosts) {
    for (const port of ports) {
      try {
        const url = `http://${host}:${port}`
        console.log(`尝试连接到开发服务器: ${url}`)
        
        await mainWindow.loadURL(url)
        connected = true
        console.log(`成功连接到开发服务器: ${url}`)
        
        // 打开开发者工具
        mainWindow.webContents.openDevTools()
        break
      } catch (error) {
        console.log(`${host}:${port} 连接失败:`, error)
        continue
      }
    }
    if (connected) break
  }

  if (!connected) {
    console.error('无法连接到任何开发服务器端口')
    // 显示错误页面
    mainWindow.loadURL(`data:text/html,
      <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
          <h2 style="color: #d32f2f;">开发服务器未找到</h2>
          <p>请启动 Vite 开发服务器：</p>
          <ul>
            <li><code>npm run dev:vite</code> - 启动 Vite 服务器</li>
            <li><code>npm run dev</code> - 同时启动服务器和 Electron</li>
          </ul>
          <p>尝试的端口: ${ports.join(', ')}</p>
          <button onclick="location.reload()" style="padding: 10px 20px; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer;">
            重试连接
          </button>
        </body>
      </html>
    `)
  }
}

/**
 * 创建配置窗口
 */
function createConfigWindow(): BrowserWindow {
  const configWindow = new BrowserWindow({
    width: 600,
    height: 500,
    parent: BrowserWindow.getFocusedWindow() || undefined,
    modal: true,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    show: false,
  })

  if (isDev) {
    loadDevServerConfig(configWindow)
  } else {
    configWindow.loadFile(join(__dirname, '../dist/index.html'), {
      hash: 'config'
    })
  }

  configWindow.once('ready-to-show', () => {
    configWindow.show()
  })

  return configWindow
}

/**
 * 加载开发服务器配置页面
 */
async function loadDevServerConfig(configWindow: BrowserWindow): Promise<void> {
  const ports = [5173, 5174, 5175, 3000, 8080]
  const hosts = ['127.0.0.1', 'localhost']
  let connected = false

  for (const host of hosts) {
    for (const port of ports) {
      try {
        const url = `http://${host}:${port}/#/config`
        console.log(`尝试连接到配置页面: ${url}`)
        
        await configWindow.loadURL(url)
        connected = true
        console.log(`成功连接到配置页面: ${url}`)
        break
      } catch (error) {
        console.log(`配置页面 ${host}:${port} 连接失败:`, error)
        continue
      }
    }
    if (connected) break
  }

  if (!connected) {
    console.error('无法连接到配置页面')
    configWindow.loadURL(`data:text/html,
      <html>
        <body style="font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5;">
          <h2 style="color: #d32f2f;">配置页面加载失败</h2>
          <p>请确保开发服务器正在运行</p>
          <button onclick="location.reload()" style="padding: 10px 20px; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer;">
            重试连接
          </button>
        </body>
      </html>
    `)
  }
}

// 应用准备就绪
app.whenReady().then(() => {
  console.log('Electron 应用启动中...')
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
}).catch((error) => {
  console.error('应用启动失败:', error)
})

// 所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的 Promise 拒绝:', reason, promise)
})

// IPC 处理程序
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: '图片文件', extensions: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  })
  return result
})

ipcMain.handle('save-file-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog({
    ...options,
    filters: [
      { name: 'JSON文件', extensions: ['json'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  })
  return result
})

ipcMain.handle('show-message-box', async (event, options) => {
  const result = await dialog.showMessageBox(options)
  return result
})

ipcMain.handle('open-external', async (event, url) => {
  await shell.openExternal(url)
})

ipcMain.handle('get-app-version', () => {
  return app.getVersion()
})

ipcMain.handle('get-app-path', () => {
  return app.getAppPath()
})
