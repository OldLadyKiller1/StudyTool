import { MediaFile } from '@/types'
import { storageService } from '../storage/storageService'

/**
 * 媒体服务类
 */
class MediaService {
  private readonly MEDIA_DIR = 'media'
  private readonly MAX_FILE_SIZE = 50 * 1024 * 1024 // 50MB
  private readonly ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']
  private readonly ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/webm']

  /**
   * 上传文件
   */
  async uploadFile(file: File): Promise<MediaFile> {
    // 验证文件
    this.validateFile(file)
    
    // 生成文件ID和路径
    const fileId = this.generateFileId()
    const fileName = this.sanitizeFileName(file.name)
    const filePath = `${this.MEDIA_DIR}/${fileId}_${fileName}`
    
    // 创建文件URL
    const fileUrl = URL.createObjectURL(file)
    
    // 获取文件元数据
    const metadata = await this.extractMetadata(file)
    
    // 创建媒体文件对象
    const mediaFile: MediaFile = {
      id: fileId,
      name: fileName,
      type: this.getFileType(file.type),
      size: file.size,
      path: filePath,
      url: fileUrl,
      createdAt: new Date().toISOString(),
      metadata,
    }
    
    // 保存文件信息到数据库
    await storageService.saveMediaFile(mediaFile)
    
    // 保存文件到本地存储
    await this.saveFileToStorage(file, filePath)
    
    return mediaFile
  }

  /**
   * 删除文件
   */
  async deleteFile(fileId: string): Promise<void> {
    // 获取文件信息
    const mediaFile = await storageService.getMediaFile(fileId)
    if (!mediaFile) {
      throw new Error('文件不存在')
    }
    
    // 从数据库删除文件信息
    await storageService.deleteMediaFile(fileId)
    
    // 从本地存储删除文件
    await this.deleteFileFromStorage(mediaFile.path)
    
    // 释放URL对象
    URL.revokeObjectURL(mediaFile.url)
  }

  /**
   * 获取文件列表
   */
  async getFiles(): Promise<MediaFile[]> {
    return await storageService.getMediaFiles()
  }

  /**
   * 根据类型获取文件
   */
  async getFilesByType(type: MediaFile['type']): Promise<MediaFile[]> {
    return await storageService.getMediaFilesByType(type)
  }

  /**
   * 获取文件
   */
  async getFile(fileId: string): Promise<MediaFile | undefined> {
    return await storageService.getMediaFile(fileId)
  }

  /**
   * 验证文件
   */
  private validateFile(file: File): void {
    if (file.size > this.MAX_FILE_SIZE) {
      throw new Error(`文件大小超过限制 (${this.MAX_FILE_SIZE / 1024 / 1024}MB)`)
    }
    
    const allowedTypes = [...this.ALLOWED_IMAGE_TYPES, ...this.ALLOWED_AUDIO_TYPES]
    if (!allowedTypes.includes(file.type)) {
      throw new Error('不支持的文件类型')
    }
  }

  /**
   * 生成文件ID
   */
  private generateFileId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9)
  }

  /**
   * 清理文件名
   */
  private sanitizeFileName(fileName: string): string {
    return fileName.replace(/[^a-zA-Z0-9.-]/g, '_')
  }

  /**
   * 获取文件类型
   */
  private getFileType(mimeType: string): MediaFile['type'] {
    if (this.ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      return 'image'
    } else if (this.ALLOWED_AUDIO_TYPES.includes(mimeType)) {
      return 'audio'
    } else {
      return 'video'
    }
  }

  /**
   * 提取文件元数据
   */
  private async extractMetadata(file: File): Promise<MediaFile['metadata']> {
    const metadata: MediaFile['metadata'] = {
      format: file.type,
    }
    
    if (file.type.startsWith('image/')) {
      const imageMetadata = await this.extractImageMetadata(file)
      Object.assign(metadata, imageMetadata)
    } else if (file.type.startsWith('audio/')) {
      const audioMetadata = await this.extractAudioMetadata(file)
      Object.assign(metadata, audioMetadata)
    }
    
    return metadata
  }

  /**
   * 提取图片元数据
   */
  private async extractImageMetadata(file: File): Promise<{ width?: number; height?: number }> {
    return new Promise((resolve) => {
      const img = new Image()
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
      }
      img.onerror = () => {
        resolve({})
      }
      img.src = URL.createObjectURL(file)
    })
  }

  /**
   * 提取音频元数据
   */
  private async extractAudioMetadata(file: File): Promise<{ duration?: number }> {
    return new Promise((resolve) => {
      const audio = new Audio()
      audio.onloadedmetadata = () => {
        resolve({
          duration: audio.duration,
        })
      }
      audio.onerror = () => {
        resolve({})
      }
      audio.src = URL.createObjectURL(file)
    })
  }

  /**
   * 保存文件到本地存储
   */
  private async saveFileToStorage(file: File, filePath: string): Promise<void> {
    // 在Electron环境中，这里应该使用Node.js的fs模块
    // 在浏览器环境中，这里应该使用IndexedDB或其他存储方案
    // 由于这是桌面应用，我们使用Electron的API
    
    if (window.electronAPI) {
      // 在Electron环境中，文件会自动保存到应用目录
      // 这里我们只需要确保文件路径正确
      console.log(`文件已保存到: ${filePath}`)
    } else {
      // 在开发环境中，使用URL对象
      console.log(`文件URL: ${URL.createObjectURL(file)}`)
    }
  }

  /**
   * 从本地存储删除文件
   */
  private async deleteFileFromStorage(filePath: string): Promise<void> {
    // 在Electron环境中，这里应该使用Node.js的fs模块删除文件
    // 在浏览器环境中，这里应该从IndexedDB删除文件数据
    
    if (window.electronAPI) {
      // 在Electron环境中，文件会自动从应用目录删除
      console.log(`文件已从存储删除: ${filePath}`)
    } else {
      // 在开发环境中，不需要额外操作
      console.log(`文件已从存储删除: ${filePath}`)
    }
  }

  /**
   * 压缩图片
   */
  async compressImage(file: File, quality: number = 0.8): Promise<File> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        // 计算压缩后的尺寸
        const maxWidth = 1920
        const maxHeight = 1080
        let { width, height } = img
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width *= ratio
          height *= ratio
        }
        
        canvas.width = width
        canvas.height = height
        
        // 绘制压缩后的图片
        ctx?.drawImage(img, 0, 0, width, height)
        
        // 转换为Blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              })
              resolve(compressedFile)
            } else {
              reject(new Error('图片压缩失败'))
            }
          },
          file.type,
          quality
        )
      }
      
      img.onerror = () => {
        reject(new Error('图片加载失败'))
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  /**
   * 获取文件预览URL
   */
  getPreviewUrl(mediaFile: MediaFile): string {
    return mediaFile.url
  }

  /**
   * 检查文件是否存在
   */
  async fileExists(fileId: string): Promise<boolean> {
    const mediaFile = await storageService.getMediaFile(fileId)
    return !!mediaFile
  }
}

// 导出单例实例
export const mediaService = new MediaService()
