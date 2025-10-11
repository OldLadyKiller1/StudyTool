/**
 * LLM服务RESTful API接口定义
 */

import { 
  ApiResponse, 
  PaginatedResponse, 
  ModelInfo, 
  ChatRequest, 
  ChatResponse, 
  AnalysisRequest, 
  AnalysisResponse,
  ServiceStatus,
  SystemPrompt,
  ServiceConfig
} from './types'

/**
 * 模型管理API
 */
export interface ModelsAPI {
  /**
   * 获取所有可用模型
   * GET /api/v1/models
   */
  list(): Promise<ApiResponse<ModelInfo[]>>
  
  /**
   * 获取特定模型信息
   * GET /api/v1/models/{id}
   */
  get(id: string): Promise<ApiResponse<ModelInfo>>
  
  /**
   * 加载模型
   * POST /api/v1/models/{id}/load
   */
  load(id: string): Promise<ApiResponse<void>>
  
  /**
   * 卸载模型
   * DELETE /api/v1/models/{id}/unload
   */
  unload(id: string): Promise<ApiResponse<void>>
  
  /**
   * 获取推荐模型
   * GET /api/v1/models/recommended
   */
  getRecommended(): Promise<ApiResponse<ModelInfo[]>>
}

/**
 * 聊天API
 */
export interface ChatAPI {
  /**
   * 创建聊天会话
   * POST /api/v1/chat/sessions
   */
  createSession(): Promise<ApiResponse<{ session_id: string }>>
  
  /**
   * 发送消息
   * POST /api/v1/chat/sessions/{session_id}/messages
   */
  sendMessage(sessionId: string, request: ChatRequest): Promise<ApiResponse<ChatResponse>>
  
  /**
   * 流式发送消息
   * POST /api/v1/chat/sessions/{session_id}/messages/stream
   */
  sendMessageStream(
    sessionId: string, 
    request: ChatRequest, 
    onChunk: (chunk: string) => void
  ): Promise<ApiResponse<ChatResponse>>
  
  /**
   * 获取会话历史
   * GET /api/v1/chat/sessions/{session_id}/messages
   */
  getHistory(sessionId: string, page?: number, limit?: number): Promise<PaginatedResponse<ChatMessage>>
  
  /**
   * 删除会话
   * DELETE /api/v1/chat/sessions/{session_id}
   */
  deleteSession(sessionId: string): Promise<ApiResponse<void>>
}

/**
 * 分析API
 */
export interface AnalysisAPI {
  /**
   * 分析内容
   * POST /api/v1/analysis
   */
  analyze(request: AnalysisRequest): Promise<ApiResponse<AnalysisResponse>>
  
  /**
   * 获取分析历史
   * GET /api/v1/analysis/history
   */
  getHistory(page?: number, limit?: number): Promise<PaginatedResponse<AnalysisResponse>>
  
  /**
   * 获取特定分析结果
   * GET /api/v1/analysis/{id}
   */
  get(id: string): Promise<ApiResponse<AnalysisResponse>>
}

/**
 * 配置API
 */
export interface ConfigAPI {
  /**
   * 获取服务配置
   * GET /api/v1/config
   */
  getConfig(): Promise<ApiResponse<ServiceConfig>>
  
  /**
   * 更新服务配置
   * PUT /api/v1/config
   */
  updateConfig(config: Partial<ServiceConfig>): Promise<ApiResponse<ServiceConfig>>
  
  /**
   * 获取系统提示词
   * GET /api/v1/config/prompts
   */
  getPrompts(): Promise<ApiResponse<SystemPrompt[]>>
  
  /**
   * 创建系统提示词
   * POST /api/v1/config/prompts
   */
  createPrompt(prompt: Omit<SystemPrompt, 'id'>): Promise<ApiResponse<SystemPrompt>>
  
  /**
   * 更新系统提示词
   * PUT /api/v1/config/prompts/{id}
   */
  updatePrompt(id: string, prompt: Partial<SystemPrompt>): Promise<ApiResponse<SystemPrompt>>
  
  /**
   * 删除系统提示词
   * DELETE /api/v1/config/prompts/{id}
   */
  deletePrompt(id: string): Promise<ApiResponse<void>>
}

/**
 * 健康检查API
 */
export interface HealthAPI {
  /**
   * 检查服务状态
   * GET /api/v1/health
   */
  getStatus(): Promise<ApiResponse<ServiceStatus>>
  
  /**
   * 检查连接
   * GET /api/v1/health/connection
   */
  checkConnection(): Promise<ApiResponse<{ connected: boolean }>>
  
  /**
   * 获取服务指标
   * GET /api/v1/health/metrics
   */
  getMetrics(): Promise<ApiResponse<{
    uptime: number
    total_requests: number
    successful_requests: number
    failed_requests: number
    average_response_time: number
  }>>
}

/**
 * 主API接口
 */
export interface LLMServiceAPI {
  models: ModelsAPI
  chat: ChatAPI
  analysis: AnalysisAPI
  config: ConfigAPI
  health: HealthAPI
}

