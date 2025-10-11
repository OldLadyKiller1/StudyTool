import { LLMResponse, LLMModel } from '@/types'
import axios, { AxiosError } from 'axios'


// 本地 LLM 配置
interface LocalLLMConfig {
  baseUrl: string
  defaultModel: string
  fallbackModel: string
  timeout: number
  retries: number
  models: Record<string, {
    name: string
    displayName: string
    description: string
    size: string
    recommended: boolean
    parameters: {
      temperature: number
      top_p: number
      max_tokens: number
      repeat_penalty: number
    }
  }>
  systemPrompts: Record<string, string>
}

/**
 * LLM服务类
 */
class LLMService {
  private config: LocalLLMConfig
  private isConnected = false
  private currentModel: string
  private fallbackModel: string

  constructor() {
    // 默认配置
    this.config = {
      baseUrl: 'http://localhost:11434',
      defaultModel: 'llava:7b',
      fallbackModel: 'llava:7b',
      timeout: 30000,
      retries: 3,
      models: {
        llama2: {
          name: 'llama2',
          displayName: 'Llama 2',
          description: 'Meta 的通用对话模型，适合学习场景',
          size: '3.8GB',
          recommended: true,
          parameters: {
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 2048,
            repeat_penalty: 1.1
          }
        },
        codellama: {
          name: 'codellama',
          displayName: 'Code Llama',
          description: '专门用于代码相关学习的模型',
          size: '3.8GB',
          recommended: true,
          parameters: {
            temperature: 0.3,
            top_p: 0.9,
            max_tokens: 2048,
            repeat_penalty: 1.1
          }
        },
        mistral: {
          name: 'mistral',
          displayName: 'Mistral',
          description: '轻量级快速响应模型',
          size: '4.1GB',
          recommended: true,
          parameters: {
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 2048,
            repeat_penalty: 1.1
          }
        },
        'llava:7b': {
          name: 'llava:7b',
          displayName: 'LLaVA 7B',
          description: '多模态视觉-语言模型，支持图像理解和分析',
          size: '4.0GB',
          recommended: true,
          parameters: {
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 2048,
            repeat_penalty: 1.1
          }
        }
      },
      systemPrompts: {
        interview: '你是一个专业的学习助手，帮助用户进行学习准备和练习。请用中文回答所有问题，提供专业、有用的建议和反馈。',
        coding: '你是一个编程学习助手，专门帮助用户准备技术学习。请用中文回答所有问题，提供准确的代码示例和解释。',
        general: '你是一个友好的AI助手，帮助用户解答各种问题。请用中文回答所有问题。',
        vision: '你是一个专业的图像分析助手，能够理解和分析图像内容。请用中文详细描述图像中的内容，包括物体、场景、人物、文字等，并提供相关的分析和见解。',
        multimodal: '你是一个多模态AI助手，能够同时处理文本和图像信息。请用中文根据用户提供的图像和问题，提供准确、详细的分析和回答。'
      }
    }
    
    this.currentModel = this.config.defaultModel
    this.fallbackModel = this.config.fallbackModel
  }

  /**
   * 初始化LLM服务
   */
  async initialize(): Promise<void> {
    try {
      await this.checkConnection()
      await this.loadModel()
    } catch (error) {
      console.error('LLM服务初始化失败:', error)
      throw new Error('LLM服务初始化失败')
    }
  }

  /**
   * 检查Ollama连接
   */
  async checkConnection(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/api/tags`, {
        timeout: this.config.timeout
      })
      
      this.isConnected = response.status === 200
      return this.isConnected
    } catch (error) {
      this.isConnected = false
      return false
    }
  }

  /**
   * 获取可用模型列表
   */
  async getModels(): Promise<LLMModel[]> {
    try {
      const response = await axios.get(`${this.config.baseUrl}/api/tags`)
      return response.data.models || []
    } catch (error) {
      console.error('获取模型列表失败:', error)
      return []
    }
  }

  /**
   * 获取配置的模型信息
   */
  getConfiguredModels(): Record<string, any> {
    return this.config.models
  }

  /**
   * 获取系统提示词
   */
  getSystemPrompt(type: string = 'interview'): string {
    return this.config.systemPrompts[type] || this.config.systemPrompts.general
  }

  /**
   * 加载模型
   */
  async loadModel(modelName: string = this.currentModel): Promise<void> {
    try {
      // 检查模型是否在配置中
      if (!this.config.models[modelName]) {
        console.warn(`模型 ${modelName} 不在配置中，使用默认模型`)
        modelName = this.config.defaultModel
      }

      const response = await axios.post(`${this.config.baseUrl}/api/generate`, {
        model: modelName,
        prompt: 'Hello',
        stream: false,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: this.config.timeout
      })
      
      if (response.status === 200) {
        this.currentModel = modelName
        this.isConnected = true
      } else {
        // 尝试使用备用模型
        if (modelName !== this.fallbackModel) {
          console.warn(`模型 ${modelName} 加载失败，尝试使用备用模型 ${this.fallbackModel}`)
          await this.loadModel(this.fallbackModel)
        } else {
          throw new Error('模型加载失败')
        }
      }
    } catch (error) {
      console.error('模型加载失败:', error)
      throw new Error('模型加载失败')
    }
  }

  /**
   * 生成文本响应
   */
  async generateResponse(
    prompt: string,
    options: {
      model?: string
      temperature?: number
      maxTokens?: number
      context?: any
      images?: File[]
    } = {}
  ): Promise<LLMResponse> {
    const startTime = Date.now()
    
    try {
      if (!this.isConnected) {
        await this.checkConnection()
        if (!this.isConnected) {
          throw new Error('LLM服务未连接')
        }
      }

      const model = options.model || this.currentModel
      const temperature = options.temperature || 0.7
      const maxTokens = options.maxTokens || 1000

      const modelConfig = this.config.models[model]
      const defaultParams = modelConfig?.parameters || this.config.models[this.config.defaultModel].parameters

      // 处理多模态请求
      let requestBody: any = {
        model,
        prompt,
        stream: false,
        options: {
          temperature: temperature || defaultParams.temperature,
          top_p: defaultParams.top_p,
          num_predict: maxTokens || defaultParams.max_tokens,
          repeat_penalty: defaultParams.repeat_penalty,
        },
      }

      // 如果没有图片，为普通文本请求添加系统提示词
      if (!options.images || options.images.length === 0) {
        const systemPrompt = this.getSystemPrompt('interview')
        requestBody = {
          model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: maxTokens || defaultParams.max_tokens,
          temperature: temperature || defaultParams.temperature,
          stream: false
        }
      }

      // 如果有图片，处理多模态请求 - 使用OpenAI兼容格式
      if (options.images && options.images.length > 0) {
        console.log(`处理 ${options.images.length} 张图片用于多模态分析`)
        const imageData = await this.processImagesForMultimodal(options.images) as string[]
        
        if (imageData.length === 0) {
          console.error('没有成功处理任何图片')
          throw new Error('图片处理失败，请检查图片格式')
        }
        
        // 使用OpenAI兼容的messages格式
        const content: Array<{
          type: 'text' | 'image_url'
          text?: string
          image_url?: { url: string }
        }> = [
          { type: 'text', text: prompt }
        ]
        
        // 添加图片到content中
        for (const base64 of imageData) {
          content.push({
            type: 'image_url',
            image_url: { 
              url: `data:image/jpeg;base64,${base64}` 
            }
          })
        }
        
        // 获取系统提示词
        const systemPrompt = this.getSystemPrompt('multimodal')
        
        requestBody = {
          model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: content
            }
          ],
          max_tokens: maxTokens || defaultParams.max_tokens,
          temperature: temperature || defaultParams.temperature,
          stream: false
        }
        
        // 确保使用支持多模态的模型
        if (!this.isMultimodalModel(model)) {
          console.warn(`模型 ${model} 可能不支持多模态，建议使用 llava:7b 或 bakllava:7b`)
        }
        
        // 添加调试信息
        console.log('📝 发送多模态请求到Ollama:')
        console.log('模型:', requestBody.model)
        console.log('消息数量:', requestBody.messages.length)
        console.log('内容类型:', Array.isArray(requestBody.messages[0].content) 
          ? requestBody.messages[0].content.map((c: any) => c.type)
          : 'text')
        console.log('图片数量:', imageData.length)
        console.log('图片base64长度:', imageData[0]?.length || 0)
        console.log('请求格式:', {
          model: requestBody.model,
          messages: requestBody.messages.length,
          contentTypes: Array.isArray(requestBody.messages[0].content) 
            ? requestBody.messages[0].content.map((c: any) => c.type)
            : 'text',
          stream: requestBody.stream
        })
      }

      // 根据请求格式选择API端点
      const apiEndpoint = requestBody.messages ? 
        `${this.config.baseUrl}/v1/chat/completions` : 
        `${this.config.baseUrl}/api/generate`
      
      const response = await axios.post(apiEndpoint, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: this.config.timeout
      })

      const data = response.data
      const processingTime = Date.now() - startTime

      // 处理不同格式的响应
      let responseText = ''
      if (data.response) {
        // 传统Ollama格式
        responseText = data.response
      } else if (data.choices && data.choices[0] && data.choices[0].message) {
        // OpenAI兼容格式
        responseText = data.choices[0].message.content
      } else {
        responseText = data.message?.content || ''
      }

      const llmResponse: LLMResponse = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        prompt,
        response: responseText,
        model,
        processingTime,
        context: options.context || {},
      }

      return llmResponse
    } catch (error) {
      console.error('生成响应失败:', error)
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError
        throw new Error(`LLM响应失败: ${axiosError.response?.status} ${axiosError.message}`)
      }
      throw new Error('生成响应失败')
    }
  }

  /**
   * 流式生成响应
   */
  async generateStreamResponse(
    prompt: string,
    onChunk: (chunk: string) => void,
    options: {
      model?: string
      temperature?: number
      maxTokens?: number
      context?: any
      signal?: AbortSignal
      images?: string[]
    } = {}
  ): Promise<LLMResponse> {
    const startTime = Date.now()
    let fullResponse = ''
    
    try {
      if (!this.isConnected) {
        await this.checkConnection()
        if (!this.isConnected) {
          throw new Error('LLM服务未连接')
        }
      }

      const model = options.model || this.currentModel
      const temperature = options.temperature || 0.7
      const maxTokens = options.maxTokens || 1000

      const modelConfig = this.config.models[model]
      const defaultParams = modelConfig?.parameters || this.config.models[this.config.defaultModel].parameters

      // 处理多模态请求
      let requestBody: any = {
        model,
        prompt,
        stream: false, // 多模态请求使用非流式，与final-test.js保持一致
        options: {
          temperature: temperature || defaultParams.temperature,
          top_p: defaultParams.top_p,
          num_predict: maxTokens || defaultParams.max_tokens,
          repeat_penalty: defaultParams.repeat_penalty,
        },
      }

      // 如果没有图片，为普通文本请求添加系统提示词
      if (!options.images || options.images.length === 0) {
        const systemPrompt = this.getSystemPrompt('interview')
        requestBody = {
          model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: maxTokens || defaultParams.max_tokens,
          temperature: temperature || defaultParams.temperature,
          stream: false
        }
      }

      // 如果有图片，处理多模态请求 - 使用OpenAI兼容格式
      if (options.images && options.images.length > 0) {
        console.log(`处理 ${options.images.length} 张图片用于多模态分析`)
        const imageData = options.images
        
        if (imageData.length === 0) {
          console.error('没有成功处理任何图片')
          throw new Error('图片处理失败，请检查图片格式')
        }
        
        // 使用OpenAI兼容的messages格式
        const content: Array<{
          type: 'text' | 'image_url'
          text?: string
          image_url?: { url: string }
        }> = [
          { type: 'text', text: prompt }
        ]
        
        // 添加图片到content中
        for (const base64 of imageData) {
          content.push({
            type: 'image_url',
            image_url: { 
              url: `data:image/jpeg;base64,${base64}` 
            }
          })
        }
        
        // 获取系统提示词
        const systemPrompt = this.getSystemPrompt('multimodal')
        
        requestBody = {
          model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: content
            }
          ],
          max_tokens: maxTokens || defaultParams.max_tokens,
          temperature: temperature || defaultParams.temperature,
          stream: false  // 多模态请求使用非流式
        }
        
        // 确保使用支持多模态的模型
        if (!this.isMultimodalModel(model)) {
          console.warn(`模型 ${model} 可能不支持多模态，建议使用 llava:7b 或 bakllava:7b`)
        }
        
        // 添加调试信息
        console.log('📝 发送多模态请求到Ollama:')
        console.log('模型:', requestBody.model)
        console.log('消息数量:', requestBody.messages.length)
        console.log('内容类型:', Array.isArray(requestBody.messages[0].content) 
          ? requestBody.messages[0].content.map((c: any) => c.type)
          : 'text')
        console.log('图片数量:', imageData.length)
        console.log('图片base64长度:', imageData[0]?.length || 0)
        console.log('请求格式:', {
          model: requestBody.model,
          messages: requestBody.messages.length,
          contentTypes: Array.isArray(requestBody.messages[0].content) 
            ? requestBody.messages[0].content.map((c: any) => c.type)
            : 'text',
          stream: requestBody.stream
        })
      }

      // 根据请求格式选择API端点
      const apiEndpoint = requestBody.messages ? 
        `${this.config.baseUrl}/v1/chat/completions` : 
        `${this.config.baseUrl}/api/generate`
      
      const response = await axios.post(apiEndpoint, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: this.config.timeout,
        signal: options.signal,
      })

      // 根据请求类型处理响应
      if (requestBody.stream) {
        // 流式响应处理 - 注意：axios默认不支持流式响应，这里需要特殊处理
        // 对于流式请求，我们使用fetch来保持兼容性
        const fetchResponse = await fetch(`${this.config.baseUrl}/api/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
          signal: options.signal,
        })

        if (!fetchResponse.ok) {
          const errorText = await fetchResponse.text()
          throw new Error(`LLM响应失败: ${fetchResponse.status} ${errorText}`)
        }

        const reader = fetchResponse.body?.getReader()
        if (!reader) {
          throw new Error('无法读取响应流')
        }

        const decoder = new TextDecoder()
        
        while (true) {
          // 检查是否被取消
          if (options.signal?.aborted) {
            throw new Error('AbortError')
          }
          
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value)
          const lines = chunk.split('\n').filter(line => line.trim())
          
          for (const line of lines) {
            // 在每次处理前检查是否被取消
            if (options.signal?.aborted) {
              throw new Error('AbortError')
            }
            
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
      } else {
        // 非流式响应处理（多模态请求）
        const responseData = response.data
        
        // 处理不同格式的响应
        let responseText = ''
        if (responseData.response) {
          // 传统Ollama格式
          responseText = responseData.response
        } else if (responseData.choices && responseData.choices[0] && responseData.choices[0].message) {
          // OpenAI兼容格式
          responseText = responseData.choices[0].message.content
        } else {
          responseText = responseData.message?.content || ''
        }
        
        if (responseText) {
          fullResponse = responseText
          console.log('\n📝 模型回答：\n--------------------------------')
          console.log(responseText)
          console.log('--------------------------------')
          // 对于非流式响应，一次性调用onChunk传递完整响应
          onChunk(responseText)
        } else {
          throw new Error('响应格式错误: 无法解析响应内容')
        }
      }

      const processingTime = Date.now() - startTime

      const llmResponse: LLMResponse = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        prompt,
        response: fullResponse,
        model,
        processingTime,
        context: options.context || {},
      }

      return llmResponse
    } catch (error) {
      console.error('流式生成响应失败:', error)
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError
        throw new Error(`LLM响应失败: ${axiosError.response?.status} ${axiosError.message}`)
      }
      throw new Error('流式生成响应失败')
    }
  }

  /**
   * 分析学习内容
   */
  async analyzeInterviewContent(
    transcriptions: string[],
    images?: string[],
    context?: any
  ): Promise<LLMResponse> {
    const prompt = this.buildAnalysisPrompt(transcriptions, images, context)
    
    return await this.generateResponse(prompt, {
      temperature: 0.3,
      maxTokens: 2000,
      context,
    })
  }

  /**
   * 生成学习建议
   */
  async generateInterviewSuggestions(
    currentTranscription: string,
    interviewHistory: string[],
    context?: any
  ): Promise<LLMResponse> {
    const prompt = this.buildSuggestionPrompt(currentTranscription, interviewHistory, context)
    
    return await this.generateResponse(prompt, {
      temperature: 0.5,
      maxTokens: 1000,
      context,
    })
  }

  /**
   * 构建分析提示词
   */
  private buildAnalysisPrompt(
    transcriptions: string[],
    images?: string[],
    context?: any
  ): string {
    let prompt = `请用中文分析以下学习内容：

学习记录：
${transcriptions.map((t, i) => `${i + 1}. ${t}`).join('\n')}

`

    if (images && images.length > 0) {
      prompt += `相关图片：${images.length}张\n`
    }

    if (context) {
      prompt += `上下文信息：${JSON.stringify(context)}\n`
    }

    prompt += `
请从以下角度进行分析：
1. 学习官的问题类型和意图
2. 候选人的回答质量和表现
3. 整体学习流程和节奏
4. 需要改进的地方
5. 关键亮点和优势

请用中文提供详细的分析报告。`

    return prompt
  }

  /**
   * 构建建议提示词
   */
  private buildSuggestionPrompt(
    currentTranscription: string,
    interviewHistory: string[],
    context?: any
  ): string {
    let prompt = `基于当前学习情况，请用中文提供实时建议：

当前对话：
${currentTranscription}

历史记录：
${interviewHistory.slice(-5).join('\n')}

`

    if (context) {
      prompt += `上下文信息：${JSON.stringify(context)}\n`
    }

    prompt += `
请用中文提供：
1. 当前回答的评估
2. 可能的后续问题预测
3. 回答建议和改进方向
4. 需要注意的要点

请用中文简洁明了地提供建议。`

    return prompt
  }

  /**
   * 获取服务状态
   */
  getStatus(): {
    isConnected: boolean
    currentModel: string
    baseUrl: string
    configuredModels: Record<string, any>
    systemPrompts: Record<string, string>
  } {
    return {
      isConnected: this.isConnected,
      currentModel: this.currentModel,
      baseUrl: this.config.baseUrl,
      configuredModels: this.config.models,
      systemPrompts: this.config.systemPrompts,
    }
  }

  /**
   * 设置模型
   */
  async setModel(modelName: string): Promise<void> {
    await this.loadModel(modelName)
  }

  /**
   * 处理图片用于多模态请求 - 与final-test.js逻辑完全一致
   */
  private async processImagesForMultimodal(images: File[]): Promise<string[]> {
    const imageData: string[] = []
    
    for (const image of images) {
      if (image.type.startsWith('image/')) {
        try {
          // 验证图片格式
          if (!this.isValidImageFormat(image)) {
            console.warn(`不支持的图片格式: ${image.name} (${image.type})`)
            continue
          }
          
          // 直接转换为base64，不进行压缩（与final-test.js一致）
          const base64 = await this.fileToBase64(image)
          
          if (base64 && base64.length > 0) {
            imageData.push(base64)
            console.log(`✅ 读取图片成功: ${image.name}, 大小: ${base64.length} 字符`)
          } else {
            console.error(`图片 ${image.name} 转换为base64失败`)
          }
        } catch (error) {
          console.error(`处理图片 ${image.name} 时出错:`, error)
        }
      } else {
        console.warn(`跳过非图片文件: ${image.name} (${image.type})`)
      }
    }
    
    console.log(`总共处理了 ${imageData.length} 张图片用于多模态分析`)
    return imageData
  }

  /**
   * 验证图片格式
   */
  private isValidImageFormat(file: File): boolean {
    const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    return supportedTypes.includes(file.type.toLowerCase())
  }

  // 压缩函数已移除，与final-test.js保持一致，直接使用原始图片

  /**
   * 将文件转换为Base64 - 与final-test.js逻辑完全一致
   * 直接读取文件内容并转换为纯base64字符串（无data URL前缀）
   */
  private fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        // 移除data:image/...;base64,前缀，只保留纯base64数据（与final-test.js一致）
        const base64 = result.split(',')[1]
        console.log('Base64数据预览:', base64.substring(0, 50) + '...')
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  /**
   * 构建视觉分析提示词
   */
  private buildVisionPrompt(userPrompt: string, context?: any): string {
    const visionSystemPrompt = this.getSystemPrompt('vision')
    
    let prompt = `${visionSystemPrompt}\n\n`
    
    if (context && context.images) {
      prompt += `用户提供了 ${context.images.length} 张图片，请用中文分析这些图片的内容。\n\n`
    }
    
    prompt += `用户问题：${userPrompt}\n\n`
    prompt += `请用中文详细分析图片内容，包括：\n`
    prompt += `1. 图片中的主要物体和场景\n`
    prompt += `2. 文字内容（如果有）\n`
    prompt += `3. 颜色、构图等视觉元素\n`
    prompt += `4. 根据用户问题提供相关分析和建议\n`
    
    return prompt
  }

  /**
   * 检查模型是否支持多模态
   */
  private isMultimodalModel(modelName: string): boolean {
    const multimodalModels = ['llava:7b', 'llava', 'bakllava:7b', 'bakllava', 'qwen-vl:7b', 'qwen-vl']
    return multimodalModels.includes(modelName.toLowerCase())
  }

  /**
   * 停止当前生成
   */
  async stopGeneration(): Promise<void> {
    // Ollama没有直接的停止API，这里可以实现超时控制
    console.log('停止生成请求')
  }
}

// 导出单例实例
export const llmService = new LLMService()
