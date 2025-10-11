/**
 * 模型资源管理器
 */

import axios from 'axios'
import { 
  ApiResponse, 
  ModelInfo, 
  ModelParameters, 
  ModelCapabilities,
  ErrorCode 
} from '../types'

export class ModelsResource {
  private baseUrl: string
  private timeout: number

  constructor(baseUrl: string, timeout: number = 30000) {
    this.baseUrl = baseUrl
    this.timeout = timeout
  }

  /**
   * 获取所有可用模型
   */
  async list(): Promise<ApiResponse<ModelInfo[]>> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/tags`, {
        timeout: this.timeout
      })

      const models = this.transformModels(response.data.models || [])
      
      return {
        success: true,
        data: models,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return this.handleError(error, 'Failed to fetch models')
    }
  }

  /**
   * 获取特定模型信息
   */
  async get(id: string): Promise<ApiResponse<ModelInfo>> {
    try {
      const response = await axios.get(`${this.baseUrl}/api/tags`, {
        timeout: this.timeout
      })

      const models = response.data.models || []
      const model = models.find((m: any) => m.name === id)
      
      if (!model) {
        return {
          success: false,
          error: {
            code: ErrorCode.MODEL_NOT_FOUND,
            message: `Model ${id} not found`
          },
          meta: {
            timestamp: new Date().toISOString(),
            requestId: this.generateRequestId()
          }
        }
      }

      const modelInfo = this.transformModel(model)
      
      return {
        success: true,
        data: modelInfo,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return this.handleError(error, `Failed to fetch model ${id}`)
    }
  }

  /**
   * 加载模型
   */
  async load(id: string): Promise<ApiResponse<void>> {
    try {
      // 通过发送一个简单的请求来"加载"模型
      await axios.post(`${this.baseUrl}/api/generate`, {
        model: id,
        prompt: 'test',
        stream: false
      }, {
        timeout: this.timeout
      })

      return {
        success: true,
        data: undefined,
        meta: {
          timestamp: new Date().toISOString(),
          requestId: this.generateRequestId()
        }
      }
    } catch (error) {
      return this.handleError(error, `Failed to load model ${id}`)
    }
  }

  /**
   * 卸载模型
   */
  async unload(id: string): Promise<ApiResponse<void>> {
    // Ollama没有直接的卸载API，这里返回成功
    return {
      success: true,
      data: undefined,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId()
      }
    }
  }

  /**
   * 获取推荐模型
   */
  async getRecommended(): Promise<ApiResponse<ModelInfo[]>> {
    const response = await this.list()
    
    if (!response.success) {
      return response
    }

    const recommended = response.data?.filter(model => model.recommended) || []
    
    return {
      success: true,
      data: recommended,
      meta: {
        timestamp: new Date().toISOString(),
        requestId: this.generateRequestId()
      }
    }
  }

  /**
   * 转换Ollama模型格式到标准格式
   */
  private transformModels(ollamaModels: any[]): ModelInfo[] {
    return ollamaModels.map(model => this.transformModel(model))
  }

  /**
   * 转换单个模型
   */
  private transformModel(ollamaModel: any): ModelInfo {
    const capabilities = this.getModelCapabilities(ollamaModel.name)
    const parameters = this.getDefaultParameters(ollamaModel.name)

    return {
      id: ollamaModel.name,
      name: ollamaModel.name,
      displayName: this.getDisplayName(ollamaModel.name),
      description: this.getDescription(ollamaModel.name),
      size: this.formatSize(ollamaModel.size),
      recommended: this.isRecommended(ollamaModel.name),
      parameters,
      capabilities,
      status: 'available'
    }
  }

  /**
   * 获取模型能力
   */
  private getModelCapabilities(modelName: string): ModelCapabilities {
    const multimodalModels = ['llava', 'bakllava', 'qwen-vl']
    const isMultimodal = multimodalModels.some(name => 
      modelName.toLowerCase().includes(name)
    )

    return {
      text: true,
      vision: isMultimodal,
      streaming: true,
      multimodal: isMultimodal
    }
  }

  /**
   * 获取默认参数
   */
  private getDefaultParameters(modelName: string): ModelParameters {
    const isMultimodal = this.getModelCapabilities(modelName).multimodal
    
    return {
      temperature: isMultimodal ? 0.7 : 0.7,
      top_p: 0.9,
      max_tokens: 2048,
      repeat_penalty: 1.1
    }
  }

  /**
   * 获取显示名称
   */
  private getDisplayName(modelName: string): string {
    const nameMap: Record<string, string> = {
      'llama2': 'Llama 2',
      'codellama': 'Code Llama',
      'mistral': 'Mistral',
      'llava': 'LLaVA',
      'llava:7b': 'LLaVA 7B',
      'bakllava': 'BakLLaVA',
      'qwen-vl': 'Qwen-VL'
    }

    return nameMap[modelName] || modelName
  }

  /**
   * 获取描述
   */
  private getDescription(modelName: string): string {
    const descMap: Record<string, string> = {
      'llama2': 'Meta的通用对话模型，适合学习场景',
      'codellama': '专门用于代码相关学习的模型',
      'mistral': '轻量级快速响应模型',
      'llava': '多模态视觉-语言模型，支持图像理解',
      'llava:7b': '多模态视觉-语言模型，支持图像理解和分析',
      'bakllava': '多模态视觉-语言模型',
      'qwen-vl': '阿里巴巴的多模态模型'
    }

    return descMap[modelName] || 'AI模型'
  }

  /**
   * 格式化大小
   */
  private formatSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  /**
   * 是否推荐
   */
  private isRecommended(modelName: string): boolean {
    const recommended = ['llama2', 'codellama', 'mistral', 'llava:7b']
    return recommended.includes(modelName)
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
   * 生成请求ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

