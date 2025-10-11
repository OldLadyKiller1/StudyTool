import { SpeechRecognitionResult, AudioTranscription } from '@/types'

/**
 * 音频服务类
 */
class AudioService {
  private recognition: SpeechRecognition | null = null
  private isListening = false
  private onResultCallback: ((result: SpeechRecognitionResult) => void) | null = null
  private onErrorCallback: ((error: string) => void) | null = null
  private onEndCallback: (() => void) | null = null

  /**
   * 初始化语音识别
   */
  initialize(): void {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      throw new Error('浏览器不支持语音识别')
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    this.recognition = new SpeechRecognition()

    // 配置语音识别
    this.recognition.continuous = true
    this.recognition.interimResults = true
    this.recognition.lang = 'zh-CN'

    // 设置事件监听器
    this.recognition.onresult = this.handleResult.bind(this)
    this.recognition.onerror = this.handleError.bind(this)
    this.recognition.onend = this.handleEnd.bind(this)
    this.recognition.onstart = this.handleStart.bind(this)
  }

  /**
   * 开始监听
   */
  startListening(options: {
    language?: string
    continuous?: boolean
    interimResults?: boolean
    onResult?: (result: SpeechRecognitionResult) => void
    onError?: (error: string) => void
    onEnd?: () => void
  } = {}): void {
    if (!this.recognition) {
      this.initialize()
    }

    if (this.isListening) {
      this.stopListening()
    }

    // 设置选项
    if (options.language) {
      this.recognition!.lang = options.language
    }
    if (options.continuous !== undefined) {
      this.recognition!.continuous = options.continuous
    }
    if (options.interimResults !== undefined) {
      this.recognition!.interimResults = options.interimResults
    }

    // 设置回调
    this.onResultCallback = options.onResult || null
    this.onErrorCallback = options.onError || null
    this.onEndCallback = options.onEnd || null

    try {
      this.recognition!.start()
    } catch (error) {
      console.error('启动语音识别失败:', error)
      if (this.onErrorCallback) {
        this.onErrorCallback('启动语音识别失败')
      }
    }
  }

  /**
   * 停止监听
   */
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
    }
  }

  /**
   * 处理识别结果
   */
  private handleResult(event: SpeechRecognitionEvent): void {
    let finalTranscript = ''
    let interimTranscript = ''
    let confidence = 0
    const alternatives: Array<{ transcript: string; confidence: number }> = []

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i]
      const transcript = result[0].transcript

      if (result.isFinal) {
        finalTranscript += transcript
        confidence = result[0].confidence
      } else {
        interimTranscript += transcript
      }

      // 收集备选结果
      if (result.length > 1) {
        for (let j = 1; j < result.length; j++) {
          alternatives.push({
            transcript: result[j].transcript,
            confidence: result[j].confidence,
          })
        }
      }
    }

    const speechResult: SpeechRecognitionResult = {
      transcript: finalTranscript || interimTranscript,
      confidence,
      isFinal: !!finalTranscript,
      alternatives,
    }

    if (this.onResultCallback) {
      this.onResultCallback(speechResult)
    }
  }

  /**
   * 处理错误
   */
  private handleError(event: SpeechRecognitionErrorEvent): void {
    let errorMessage = '语音识别错误'
    
    switch (event.error) {
      case 'no-speech':
        errorMessage = '未检测到语音'
        break
      case 'audio-capture':
        errorMessage = '音频捕获失败'
        break
      case 'not-allowed':
        errorMessage = '麦克风权限被拒绝'
        break
      case 'network':
        errorMessage = '网络错误'
        break
      case 'aborted':
        errorMessage = '语音识别被中止'
        break
      case 'language-not-supported':
        errorMessage = '不支持的语言'
        break
      default:
        errorMessage = `语音识别错误: ${event.error}`
    }

    console.error('语音识别错误:', event.error)
    
    if (this.onErrorCallback) {
      this.onErrorCallback(errorMessage)
    }
  }

  /**
   * 处理结束
   */
  private handleEnd(): void {
    this.isListening = false
    
    if (this.onEndCallback) {
      this.onEndCallback()
    }
  }

  /**
   * 处理开始
   */
  private handleStart(): void {
    this.isListening = true
  }

  /**
   * 检查是否支持语音识别
   */
  isSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
  }

  /**
   * 获取支持的语言列表
   */
  getSupportedLanguages(): string[] {
    return [
      'zh-CN', // 中文（简体）
      'zh-TW', // 中文（繁体）
      'en-US', // 英语（美国）
      'en-GB', // 英语（英国）
      'ja-JP', // 日语
      'ko-KR', // 韩语
    ]
  }

  /**
   * 设置语言
   */
  setLanguage(language: string): void {
    if (this.recognition) {
      this.recognition.lang = language
    }
  }

  /**
   * 获取当前状态
   */
  getStatus(): {
    isListening: boolean
    isSupported: boolean
    language: string
  } {
    return {
      isListening: this.isListening,
      isSupported: this.isSupported(),
      language: this.recognition?.lang || 'zh-CN',
    }
  }

  /**
   * 创建音频转录对象
   */
  createTranscription(
    text: string,
    confidence: number,
    speaker: 'interviewer' | 'candidate' = 'candidate',
    duration: number = 0
  ): Omit<AudioTranscription, 'id'> {
    return {
      timestamp: new Date().toISOString(),
      text,
      confidence,
      speaker,
      duration,
    }
  }

  /**
   * 请求麦克风权限
   */
  async requestMicrophonePermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach(track => track.stop())
      return true
    } catch (error) {
      console.error('麦克风权限请求失败:', error)
      return false
    }
  }

  /**
   * 检查麦克风权限
   */
  async checkMicrophonePermission(): Promise<boolean> {
    try {
      const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName })
      return permission.state === 'granted'
    } catch (error) {
      console.error('检查麦克风权限失败:', error)
      return false
    }
  }
}

// 导出单例实例
export const audioService = new AudioService()

// 类型声明
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
