/**
 * LLM服务RESTful API类型定义
 */

// 基础响应格式
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    timestamp: string
    requestId: string
    processingTime?: number
  }
}

// 分页响应
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// 模型相关类型
export interface ModelInfo {
  id: string
  name: string
  displayName: string
  description: string
  size: string
  recommended: boolean
  parameters: ModelParameters
  capabilities: ModelCapabilities
  status: 'available' | 'loading' | 'error'
}

export interface ModelParameters {
  temperature: number
  top_p: number
  max_tokens: number
  repeat_penalty: number
}

export interface ModelCapabilities {
  text: boolean
  vision: boolean
  streaming: boolean
  multimodal: boolean
}

// 聊天相关类型
export interface ChatMessage {
  id: string
  role: 'system' | 'user' | 'assistant'
  content: string | ChatContent[]
  timestamp: string
  metadata?: Record<string, any>
}

export interface ChatContent {
  type: 'text' | 'image_url'
  text?: string
  image_url?: {
    url: string
    detail?: 'auto' | 'low' | 'high'
  }
}

export interface ChatRequest {
  messages: ChatMessage[]
  model: string
  temperature?: number
  max_tokens?: number
  stream?: boolean
  context?: Record<string, any>
}

export interface ChatResponse {
  id: string
  model: string
  message: ChatMessage
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
  processing_time: number
}

// 流式响应
export interface StreamChunk {
  id: string
  delta: {
    content?: string
    role?: string
  }
  finish_reason?: 'stop' | 'length' | 'error'
}

// 分析相关类型
export interface AnalysisRequest {
  content: string[]
  images?: string[]
  analysis_type: 'interview' | 'coding' | 'general' | 'vision'
  context?: Record<string, any>
}

export interface AnalysisResponse {
  id: string
  analysis_type: string
  summary: string
  insights: string[]
  recommendations: string[]
  confidence: number
  processing_time: number
}

// 配置相关类型
export interface ServiceConfig {
  baseUrl: string
  timeout: number
  retries: number
  defaultModel: string
  fallbackModel: string
}

export interface SystemPrompt {
  id: string
  name: string
  content: string
  category: string
  is_default: boolean
}

// 服务状态
export interface ServiceStatus {
  is_connected: boolean
  current_model: string
  available_models: string[]
  service_health: 'healthy' | 'degraded' | 'unhealthy'
  uptime: number
  last_activity: string
}

// 错误类型
export enum ErrorCode {
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  MODEL_NOT_FOUND = 'MODEL_NOT_FOUND',
  INVALID_REQUEST = 'INVALID_REQUEST',
  PROCESSING_ERROR = 'PROCESSING_ERROR',
  TIMEOUT = 'TIMEOUT',
  RATE_LIMITED = 'RATE_LIMITED',
  UNAUTHORIZED = 'UNAUTHORIZED',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

export interface ApiError {
  code: ErrorCode
  message: string
  details?: any
  timestamp: string
  request_id?: string
}
