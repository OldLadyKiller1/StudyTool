import { openDB, DBSchema, IDBPDatabase } from 'idb'
import { InterviewRecord, AppConfig, MediaFile } from '@/types'

/**
 * 数据库模式定义
 */
interface InterviewDB extends DBSchema {
  interviews: {
    key: string
    value: InterviewRecord
    indexes: { 'by-date': string; 'by-status': string }
  }
  config: {
    key: string
    value: AppConfig
  }
  mediaFiles: {
    key: string
    value: MediaFile
    indexes: { 'by-type': string; 'by-date': string }
  }
}

/**
 * 存储服务类
 */
class StorageService {
  private db: IDBPDatabase<InterviewDB> | null = null
  private readonly DB_NAME = 'InterviewAssistantDB'
  private readonly DB_VERSION = 1

  /**
   * 初始化数据库
   */
  async initialize(): Promise<void> {
    try {
      this.db = await openDB<InterviewDB>(this.DB_NAME, this.DB_VERSION, {
        upgrade(db) {
          // 创建学习记录表
          if (!db.objectStoreNames.contains('interviews')) {
            const interviewStore = db.createObjectStore('interviews', {
              keyPath: 'id',
            })
            interviewStore.createIndex('by-date', 'date')
            interviewStore.createIndex('by-status', 'status')
          }

          // 创建配置表
          if (!db.objectStoreNames.contains('config')) {
            db.createObjectStore('config', {
              keyPath: 'id',
            })
          }

          // 创建媒体文件表
          if (!db.objectStoreNames.contains('mediaFiles')) {
            const mediaStore = db.createObjectStore('mediaFiles', {
              keyPath: 'id',
            })
            mediaStore.createIndex('by-type', 'type')
            mediaStore.createIndex('by-date', 'createdAt')
          }
        },
      })
    } catch (error) {
      console.error('数据库初始化失败:', error)
      throw new Error('数据库初始化失败')
    }
  }

  /**
   * 确保数据库已初始化
   */
  private async ensureDB(): Promise<IDBPDatabase<InterviewDB>> {
    if (!this.db) {
      await this.initialize()
    }
    if (!this.db) {
      throw new Error('数据库未初始化')
    }
    return this.db
  }

  // ========== 学习记录相关方法 ==========

  /**
   * 保存学习记录
   */
  async saveInterview(interview: InterviewRecord): Promise<void> {
    const db = await this.ensureDB()
    await db.put('interviews', interview)
  }

  /**
   * 获取学习记录
   */
  async getInterview(id: string): Promise<InterviewRecord | undefined> {
    const db = await this.ensureDB()
    return await db.get('interviews', id)
  }

  /**
   * 获取所有学习记录
   */
  async getInterviews(): Promise<InterviewRecord[]> {
    const db = await this.ensureDB()
    return await db.getAll('interviews')
  }

  /**
   * 根据状态获取学习记录
   */
  async getInterviewsByStatus(status: InterviewRecord['status']): Promise<InterviewRecord[]> {
    const db = await this.ensureDB()
    return await db.getAllFromIndex('interviews', 'by-status', status)
  }

  /**
   * 根据日期范围获取学习记录
   */
  async getInterviewsByDateRange(startDate: string, endDate: string): Promise<InterviewRecord[]> {
    const db = await this.ensureDB()
    const allInterviews = await db.getAll('interviews')
    return allInterviews.filter(interview => 
      interview.date >= startDate && interview.date <= endDate
    )
  }

  /**
   * 删除学习记录
   */
  async deleteInterview(id: string): Promise<void> {
    const db = await this.ensureDB()
    await db.delete('interviews', id)
  }

  /**
   * 搜索学习记录
   */
  async searchInterviews(query: string): Promise<InterviewRecord[]> {
    const db = await this.ensureDB()
    const allInterviews = await db.getAll('interviews')
    const lowerQuery = query.toLowerCase()
    
    return allInterviews.filter(interview =>
      interview.title.toLowerCase().includes(lowerQuery) ||
      interview.notes.toLowerCase().includes(lowerQuery) ||
      interview.audioTranscriptions.some(t => t.text.toLowerCase().includes(lowerQuery))
    )
  }

  // ========== 配置相关方法 ==========

  /**
   * 保存配置
   */
  async saveConfig(config: AppConfig): Promise<void> {
    const db = await this.ensureDB()
    await db.put('config', { id: 'main', ...config })
  }

  /**
   * 获取配置
   */
  async getConfig(): Promise<AppConfig> {
    const db = await this.ensureDB()
    const config = await db.get('config', 'main')
    
    if (!config) {
      // 返回默认配置
      return {
        theme: 'light',
        language: 'zh-CN',
        audioSettings: {
          enabled: true,
          language: 'zh-CN',
          continuous: true,
          interimResults: true,
        },
        llmSettings: {
          model: 'llama2',
          temperature: 0.7,
          maxTokens: 1000,
          enabled: true,
        },
        storageSettings: {
          autoSave: true,
          backupInterval: 24,
          maxRecords: 100,
        },
        permissions: {
          audio: false,
          camera: false,
          fileSystem: true,
          network: false,
        },
      }
    }
    
    return config
  }

  // ========== 媒体文件相关方法 ==========

  /**
   * 保存媒体文件信息
   */
  async saveMediaFile(mediaFile: MediaFile): Promise<void> {
    const db = await this.ensureDB()
    await db.put('mediaFiles', mediaFile)
  }

  /**
   * 获取媒体文件信息
   */
  async getMediaFile(id: string): Promise<MediaFile | undefined> {
    const db = await this.ensureDB()
    return await db.get('mediaFiles', id)
  }

  /**
   * 获取所有媒体文件
   */
  async getMediaFiles(): Promise<MediaFile[]> {
    const db = await this.ensureDB()
    return await db.getAll('mediaFiles')
  }

  /**
   * 根据类型获取媒体文件
   */
  async getMediaFilesByType(type: MediaFile['type']): Promise<MediaFile[]> {
    const db = await this.ensureDB()
    return await db.getAllFromIndex('mediaFiles', 'by-type', type)
  }

  /**
   * 删除媒体文件信息
   */
  async deleteMediaFile(id: string): Promise<void> {
    const db = await this.ensureDB()
    await db.delete('mediaFiles', id)
  }

  // ========== 数据管理方法 ==========

  /**
   * 导出数据
   */
  async exportData(): Promise<{
    interviews: InterviewRecord[]
    config: AppConfig
    mediaFiles: MediaFile[]
    exportDate: string
  }> {
    const interviews = await this.getInterviews()
    const config = await this.getConfig()
    const mediaFiles = await this.getMediaFiles()
    
    return {
      interviews,
      config,
      mediaFiles,
      exportDate: new Date().toISOString(),
    }
  }

  /**
   * 导入数据
   */
  async importData(data: {
    interviews?: InterviewRecord[]
    config?: AppConfig
    mediaFiles?: MediaFile[]
  }): Promise<void> {
    const db = await this.ensureDB()
    const tx = db.transaction(['interviews', 'config', 'mediaFiles'], 'readwrite')
    
    try {
      if (data.interviews) {
        for (const interview of data.interviews) {
          await tx.objectStore('interviews').put(interview)
        }
      }
      
      if (data.config) {
        await tx.objectStore('config').put({ id: 'main', ...data.config })
      }
      
      if (data.mediaFiles) {
        for (const mediaFile of data.mediaFiles) {
          await tx.objectStore('mediaFiles').put(mediaFile)
        }
      }
      
      await tx.done
    } catch (error) {
      console.error('数据导入失败:', error)
      throw new Error('数据导入失败')
    }
  }

  /**
   * 清空所有数据
   */
  async clearAllData(): Promise<void> {
    const db = await this.ensureDB()
    const tx = db.transaction(['interviews', 'config', 'mediaFiles'], 'readwrite')
    
    try {
      await tx.objectStore('interviews').clear()
      await tx.objectStore('config').clear()
      await tx.objectStore('mediaFiles').clear()
      await tx.done
    } catch (error) {
      console.error('清空数据失败:', error)
      throw new Error('清空数据失败')
    }
  }

  /**
   * 获取数据库统计信息
   */
  async getStats(): Promise<{
    interviewCount: number
    mediaFileCount: number
    totalSize: number
    lastModified: string
  }> {
    const db = await this.ensureDB()
    const interviews = await db.getAll('interviews')
    const mediaFiles = await db.getAll('mediaFiles')
    
    const totalSize = mediaFiles.reduce((sum, file) => sum + file.size, 0)
    const lastModified = interviews.length > 0 
      ? Math.max(...interviews.map(i => new Date(i.updatedAt).getTime())).toString()
      : new Date().toISOString()
    
    return {
      interviewCount: interviews.length,
      mediaFileCount: mediaFiles.length,
      totalSize,
      lastModified,
    }
  }
}

// 导出单例实例
export const storageService = new StorageService()
