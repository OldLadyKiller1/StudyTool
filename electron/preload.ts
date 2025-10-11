import { contextBridge, ipcRenderer } from 'electron'

/**
 * 暴露安全的API给渲染进程
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // 文件对话框
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileDialog: (options: any) => ipcRenderer.invoke('save-file-dialog', options),
  
  // 消息框
  showMessageBox: (options: any) => ipcRenderer.invoke('show-message-box', options),
  
  // 外部链接
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
  
  // 应用信息
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
})

// 类型声明
declare global {
  interface Window {
    electronAPI: {
      openFileDialog: () => Promise<any>
      saveFileDialog: (options: any) => Promise<any>
      showMessageBox: (options: any) => Promise<any>
      openExternal: (url: string) => Promise<void>
      getAppVersion: () => Promise<string>
      getAppPath: () => Promise<string>
    }
  }
}
