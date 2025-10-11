/**
 * 聊天资源管理器
 */

import axios from 'axios'
import { 
  ApiResponse, 
  PaginatedResponse, 
  ChatRequest, 
  ChatResponse, 
  ChatMessage,
  ErrorCode 
} from '../types'

export class ChatResource {
  private baseUrl: string
  private timeout: number
  private sessions: Map<string, ChatMessage[]> = new Map()

  constructor(baseUrl: string, timeout: number = 30000) {
    this.baseUrl = baseUrl
    this.timeout = timeout
  }

  /**
   * 创建聊天会话
   */
  async createSession(): Promise<ApiResponse<{ session_id: string }>> {
    try {
      const sessionId = this.generateSessionId()
      this.sessions.set(sessionId, [])
      
      return {
        success: true,
        data: { session_id: sessionId },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return this.handleError(error, 'Failed to create session')
    }
  }

  /**
   * 发送消息
   */
  async sendMessage(sessionId: string, request: ChatRequest): Promise<ApiResponse<ChatResponse>> {
    try {
      const startTime = Date.now()
      
      // 验证会话存在
      if (!this.sessions.has(sessionId)) {
        return {
          success: false,
          error: {
            code: ErrorCode.INVALID_REQUEST,
            message: `Session ${sessionId} not found`
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: this.generateRequestId()
          }
        }
      }

      // 构建请求体
      const requestBody = this.buildRequestBody(request)
      
      // 选择API端点
      const apiEndpoint = this.getApiEndpoint(requestBody)
      
      // 发送请求
      const response = await axios.post(apiEndpoint, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: this.timeout
      })

      // 处理响应
      const responseData = response.data
      const processingTime = Date.now() - startTime
      
      const chatMessage = this.buildChatMessage(responseData, request.messages)
      const chatResponse = this.buildChatResponse(responseData, request.model, processingTime)
      
      // 保存到会话历史
      this.sessions.get(sessionId)?.push(chatMessage)
      
      return {
        success: true,
        data: chatResponse,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId(),
          processingTime
        }
      }
    } catch (error) {
      return this.handleError(error, 'Failed to send message')
    }
  }

  /**
   * 流式发送消息
   */
  async sendMessageStream(
    sessionId: string, 
    request: ChatRequest, 
    onChunk: (chunk: string) => void
  ): Promise<ApiResponse<ChatResponse>> {
    try {
      const startTime = Date.now()
      
      // 验证会话存在
      if (!this.sessions.has(sessionId)) {
        return {
          success: false,
          error: {
            code: ErrorCode.INVALID_REQUEST,
            message: `Session ${sessionId} not found`
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: this.generateRequestId()
          }
        }
      }

      // 构建请求体
      const requestBody = this.buildRequestBody(request, true)
      
      // 使用fetch进行流式请求
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      // 处理流式响应
      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error('无法读取响应流')
      }

      const decoder = new TextDecoder()
      let fullResponse = ''
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(line => line.trim())
        
        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            if (data.response) {
              fullResponse += data.response
              onChunk(data.response)
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }

      const processingTime = Date.now() - startTime
      
      // 构建响应
      const chatMessage: ChatMessage = {
        id: this.generateMessageId(),
        role: 'assistant',
        content: fullResponse,
        timestamp: new Date().toISOString()
      }
      
      const chatResponse: ChatResponse = {
        id: this.generateMessageId(),
        model: request.model,
        message: chatMessage,
        usage: {
          prompt_tokens: this.estimateTokens(request.messages),
          completion_tokens: this.estimateTokens([{ content: fullResponse } as ChatMessage]),
          total_tokens: this.estimateTokens(request.messages) + this.estimateTokens([{ content: fullResponse } as ChatMessage])
        },
        processing_time: processingTime
      }
      
      // 保存到会话历史
      this.sessions.get(sessionId)?.push(chatMessage)
      
      return {
        success: true,
        data: chatResponse,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId(),
          processingTime
        }
      }
    } catch (error) {
      return this.handleError(error, 'Failed to send stream message')
    }
  }

  /**
   * 获取会话历史
   */
  async getHistory(sessionId: string, page: number = 1, limit: number = 50): Promise<PaginatedResponse<ChatMessage>> {
    try {
      const messages = this.sessions.get(sessionId) || []
      const startIndex = (page - 1) * limit
      const endIndex = startIndex + limit
      const paginatedMessages = messages.slice(startIndex, endIndex)
      
      return {
        success: true,
        data: paginatedMessages,
        pagination: {
          page,
          limit,
          total: messages.length,
          totalPages: Math.ceil(messages.length / limit)
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return {
        success: false,
        data: [],
        pagination: {
          page: 1,
          limit: 50,
          total: 0,
          totalPages: 0
        },
        error: {
          code: ErrorCode.INTERNAL_ERROR,
          message: 'Failed to get chat history'
        },
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    }
  }

  /**
   * 删除会话
   */
  async deleteSession(sessionId: string): Promise<ApiResponse<void>> {
    try {
      this.sessions.delete(sessionId)
      
      return {
        success: true,
        data: undefined,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return this.handleError(error, 'Failed to delete session')
    }
  }

  /**
   * 构建请求体
   */
  private buildRequestBody(request: ChatRequest, stream: boolean = false): any {
    // 检查是否有多模态内容
    const hasMultimodalContent = request.messages.some(msg => 
      Array.isArray(msg.content) && msg.content.some(c => c.type === 'image_url')
    )

    if (hasMultimodalContent) {
      // 多模态请求使用OpenAI兼容格式
      return {
        model: request.model,
        messages: request.messages,
        max_tokens: request.max_tokens,
        temperature: request.temperature,
        stream: stream
      }
    } else {
      // 普通文本请求
      const lastMessage = request.messages[request.messages.length - 1]
      const prompt = typeof lastMessage.content === 'string' 
        ? lastMessage.content 
        : lastMessage.content.find(c => c.type === 'text')?.text || ''
      
      return {
        model: request.model,
        prompt,
        stream: stream,
        options: {
          temperature: request.temperature || 0.7,
          num_predict: request.max_tokens || 1000
        }
      }
    }
  }

  /**
   * 获取API端点
   */
  private getApiEndpoint(requestBody: any): string {
    return requestBody.messages 
      ? `${this.baseUrl}/v1/chat/completions`
      : `${this.baseUrl}/api/generate`
  }

  /**
   * 构建聊天消息
   */
  private buildChatMessage(responseData: any, requestMessages: ChatMessage[]): ChatMessage {
    let content = ''
    
    if (responseData.response) {
      content = responseData.response
    } else if (responseData.choices?.[0]?.message) {
      content = responseData.choices[0].message.content
    } else {
      content = responseData.message?.content || ''
    }

    return {
      id: this.generateMessageId(),
      role: 'assistant',
      content,
      timestamp: new Date().toISOString()
    }
  }

  /**
   * 构建聊天响应
   */
  private buildChatResponse(responseData: any, model: string, processingTime: number): ChatResponse {
    const message = this.buildChatMessage(responseData, [])
    
    return {
      id: this.generateMessageId(),
      model,
      message,
      usage: {
        prompt_tokens: 0, // 实际应用中需要准确计算
        completion_tokens: 0,
        total_tokens: 0
      },
      processing_time: processingTime
    }
  }

  /**
   * 估算token数量（简化实现）
   */
  private estimateTokens(messages: ChatMessage[]): number {
    const text = messages.map(msg => 
      typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)
    ).join(' ')
    return Math.ceil(text.length / 4) // 粗略估算
  }

  /**
   * 处理错误
   */
  private handleError(error: any, message: string): ApiResponse<any> {
    const errorCode = this.getErrorCode(error)
    
    return {
      success: false,
      error: {
        code: errorCode,
        message: `${message}: ${error.message || 'Unknown error'}`,
        details: error.response?.data
      },
      meta: {
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId()
      }
    }
  }

  /**
   * 获取错误代码
   */
  private getErrorCode(error: any): ErrorCode {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return ErrorCode.CONNECTION_FAILED
    }
    if (error.response?.status === 404) {
      return ErrorCode.MODEL_NOT_FOUND
    }
    if (error.response?.status === 400) {
      return ErrorCode.INVALID_REQUEST
    }
    if (error.code === 'ETIMEDOUT') {
      return ErrorCode.TIMEOUT
    }
    return ErrorCode.INTERNAL_ERROR
  }

  /**
   * 生成会话ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * 生成消息ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

