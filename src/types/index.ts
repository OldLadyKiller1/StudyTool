/**
 * 学习记录类型
 */
export interface InterviewRecord {
  id: string
  title: string
  date: string
  duration: number // 分钟
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
  notes: string
  images: string[] // 图片文件路径
  audioTranscriptions: AudioTranscription[]
  llmResponses: LLMResponse[]
  tags: string[] // 标签数组
  createdAt: string
  updatedAt: string
}

/**
 * 音频转录类型
 */
export interface AudioTranscription {
  id: string
  timestamp: string
  text: string
  confidence: number
  speaker: 'interviewer' | 'candidate'
  duration: number
}

/**
 * LLM响应类型
 */
export interface LLMResponse {
  id: string
  timestamp: string
  prompt: string
  response: string
  userMessage?: string // 用户发送的消息
  model: string
  processingTime: number
  context: {
    interviewId: string
    previousResponses: string[]
    images?: string[]
  }
}

/**
 * 应用配置类型
 */
export interface AppConfig {
  theme: 'light' | 'dark' | 'auto'
  language: 'zh-CN' | 'en-US'
  audioSettings: {
    enabled: boolean
    language: string
    continuous: boolean
    interimResults: boolean
  }
  llmSettings: {
    model: string
    temperature: number
    maxTokens: number
    enabled: boolean
  }
  storageSettings: {
    autoSave: boolean
    backupInterval: number // 小时
    maxRecords: number
  }
  permissions: {
    audio: boolean
    camera: boolean
    fileSystem: boolean
    network: boolean
  }
}

/**
 * 媒体文件类型
 */
export interface MediaFile {
  id: string
  name: string
  type: 'image' | 'audio' | 'video'
  size: number
  path: string
  url: string
  createdAt: string
  metadata?: {
    width?: number
    height?: number
    duration?: number
    format?: string
  }
}

/**
 * 权限类型
 */
export interface Permission {
  id: string
  name: string
  description: string
  granted: boolean
  required: boolean
  category: 'audio' | 'camera' | 'file' | 'network' | 'system'
}

/**
 * 应用状态类型
 */
export interface AppState {
  currentInterview: InterviewRecord | null
  interviews: InterviewRecord[]
  config: AppConfig
  permissions: Permission[]
  mediaFiles: MediaFile[]
  isRecording: boolean
  isProcessing: boolean
  error: string | null
  notifications: Notification[]
}

/**
 * 通知类型
 */
export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: string
  read: boolean
  actions?: NotificationAction[]
}

/**
 * 通知操作类型
 */
export interface NotificationAction {
  id: string
  label: string
  action: () => void
}

/**
 * LLM模型信息类型
 */
export interface LLMModel {
  name: string
  size: string
  modified: string
  digest: string
  details: {
    format: string
    family: string
    families: string[]
    parameter_size: string
    quantization_level: string
  }
}

/**
 * 语音识别结果类型
 */
export interface SpeechRecognitionResult {
  transcript: string
  confidence: number
  isFinal: boolean
  alternatives: Array<{
    transcript: string
    confidence: number
  }>
}

/**
 * 窗口类型
 */
export type WindowType = 'main' | 'config' | 'history' | 'settings'

/**
 * 路由类型
 */
export interface RouteConfig {
  path: string
  component: React.ComponentType
  title: string
  icon?: string
  requiresAuth?: boolean
}

/**
 * 标签类型
 */
export interface Tag {
  id: string
  name: string
  color: string
  count: number
  createdAt: string
}

/**
 * 标签筛选选项
 */
export interface TagFilter {
  selectedTags: string[]
  searchText: string
  status: 'all' | 'pending' | 'in-progress' | 'completed' | 'cancelled'
}
