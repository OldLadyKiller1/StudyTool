import React, { useState, useRef, useEffect } from 'react'
import {
  Box,
  TextField,
  Button,
  Typography,
  List,
  ListItem,
  Avatar,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  InputAdornment,
  Tooltip,
  Card,
  CardMedia,
  CardContent,
  Grid,
} from '@mui/material'
import {
  Send as SendIcon,
  Psychology as PsychologyIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  Mic as MicIcon,
  AttachFile as AttachFileIcon,
  Stop as StopIcon,
  Square as SquareIcon,
  Close as CloseIcon,
  Image as ImageIcon,
  AudioFile as AudioFileIcon,
  Clear as ClearIcon,
  Storage as StorageIcon,
} from '@mui/icons-material'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { llmService } from '@/services/llm/llmService'
import { addLLMResponse, clearInterviewLLMResponses, clearAllLLMResponses } from '@/store/slices/interviewSlice'
import { processImagesForMultimodal, createImagePreviewUrl, revokeImagePreviewUrl, formatFileSize } from '@/utils/imageUtils'
import { llmChatStyles } from '@/styles/LLMChat.styles'

interface LLMChatProps {
  interviewId?: string
  context?: any
  disabled?: boolean
  isFullscreen?: boolean
}

interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: string
  isStreaming?: boolean
  images?: File[]
}

/**
 * LLM聊天组件
 */
const LLMChat: React.FC<LLMChatProps> = ({
  interviewId,
  context,
  disabled = false,
  isFullscreen = false,
}) => {
  const dispatch = useAppDispatch()
  const { config } = useAppSelector((state) => state.config)
  const { currentInterview } = useAppSelector((state) => state.interview)
  
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true)
  const [previewUrls, setPreviewUrls] = useState<{ [key: string]: string }>({})
  const [expandedImage, setExpandedImage] = useState<string | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    checkLLMConnection()
  }, [])

  // 加载历史消息
  useEffect(() => {
    if (currentInterview && currentInterview.llmResponses) {
      const historyMessages: ChatMessage[] = []
      
      // 将 LLM 响应转换为聊天消息
      currentInterview.llmResponses.forEach((response) => {
        // 添加用户消息（如果有的话）
        if (response.userMessage) {
          historyMessages.push({
            id: `user-${response.id}`,
            type: 'user',
            content: response.userMessage,
            timestamp: response.timestamp,
          })
        }
        
        // 添加助手响应
        historyMessages.push({
          id: `assistant-${response.id}`,
          type: 'assistant',
          content: response.response,
          timestamp: response.timestamp,
        })
      })
      
      setMessages(historyMessages)
    }
  }, [currentInterview])

  useEffect(() => {
    if (shouldAutoScroll) {
    scrollToBottom()
    }
  }, [messages, shouldAutoScroll])

  const checkLLMConnection = async () => {
    try {
      const connected = await llmService.checkConnection()
      setIsConnected(connected)
      if (!connected) {
        setError('LLM服务未连接，请检查Ollama是否正在运行')
      }
    } catch (error) {
      setIsConnected(false)
      setError('无法连接到LLM服务')
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsGenerating(false)
    setIsLoading(false)
    
    // 更新最后一条消息状态
    setMessages(prev => 
      prev.map(msg => 
        msg.isStreaming 
          ? { ...msg, isStreaming: false }
          : msg
      )
    )
  }

  const handleSendMessage = async () => {
    if ((!inputValue.trim() && attachedFiles.length === 0) || isLoading || !isConnected) return

    // 构建用户消息内容
    let messageContent = inputValue.trim()
    if (attachedFiles.length > 0) {
      const fileNames = attachedFiles.map(f => f.name).join(', ')
      messageContent += `\n\n[已上传文件: ${fileNames}]`
    }

    // 过滤出图片文件
    const imageFiles = attachedFiles.filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length > 0) {
      console.log(`📝 准备发送 ${imageFiles.length} 张图片用于多模态分析`)
    }
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: messageContent,
      timestamp: new Date().toISOString(),
      images: imageFiles,
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)
    setIsGenerating(true)
    setError(null)
    setShouldAutoScroll(true) // 新消息时启用自动滚动

    // 创建流式响应消息
    const assistantMessageId = (Date.now() + 1).toString()
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      type: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isStreaming: true,
    }

    try {
      setMessages(prev => [...prev, assistantMessage])

      // 创建 AbortController 用于停止生成
      abortControllerRef.current = new AbortController()

      // 过滤出图片文件
      const imageFiles = attachedFiles.filter(file => file.type.startsWith('image/'))
      
      // 处理图片文件 - 与final-test.js逻辑一致
      let processedImages: string[] = []
      if (imageFiles.length > 0) {
        console.log(`📝 发送 ${imageFiles.length} 张图片用于多模态分析`)
        processedImages = await processImagesForMultimodal(imageFiles)
        console.log(`✅ 成功处理 ${processedImages.length} 张图片`)
      }
      
      // 生成LLM响应
      const response = await llmService.generateStreamResponse(
        inputValue.trim() || '请分析这些图片',
        (chunk: string) => {
          // 检查是否被停止
          if (abortControllerRef.current?.signal.aborted) {
            return
          }
          setMessages(prev => 
            prev.map(msg => 
              msg.id === assistantMessageId 
                ? { ...msg, content: msg.content + chunk }
                : msg
            )
          )
        },
        {
          model: config.llmSettings.model,
          temperature: config.llmSettings.temperature,
          maxTokens: config.llmSettings.maxTokens,
          context: {
            interviewId,
            previousResponses: messages.filter(m => m.type === 'assistant').map(m => m.content),
            images: imageFiles.map(f => f.name),
            ...context,
          },
          images: processedImages, // 传递已处理的base64字符串数组
          signal: abortControllerRef.current?.signal,
        }
      )

      // 更新消息状态
      setMessages(prev => 
        prev.map(msg => 
          msg.id === assistantMessageId 
            ? { ...msg, isStreaming: false }
            : msg
        )
      )

      // 保存LLM响应到数据库
      if (interviewId) {
        dispatch(addLLMResponse({
          interviewId,
          response: {
            ...response,
            userMessage: inputValue.trim(), // 保存用户消息
          },
        }))
      }

      // 清除附件文件
      setAttachedFiles([])
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        // 用户主动停止生成，不显示错误
        console.log('生成已停止')
      } else {
        setError(error instanceof Error ? error.message : '生成响应失败')
        // 移除流式消息
        setMessages(prev => prev.filter(msg => msg.id !== assistantMessageId))
      }
    } finally {
      setIsLoading(false)
      setIsGenerating(false)
      abortControllerRef.current = null
    }
  }

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendMessage()
    }
  }

  const handleRetry = () => {
    checkLLMConnection()
  }

  const handleScroll = (event: React.UIEvent<HTMLUListElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10 // 10px 容差
    
    // 如果用户滚动到底部，启用自动滚动；否则禁用
    setShouldAutoScroll(isAtBottom)
  }

  const handleStartRecording = () => {
    setIsRecording(true)
    // TODO: 实现语音录制逻辑
  }

  const handleStopRecording = () => {
    setIsRecording(false)
    // TODO: 实现停止录制和语音转文字逻辑
  }

  const handleClearMessages = () => {
    setMessages([])
    setAttachedFiles([])
    setError(null)
    // 清理所有预览URL
    Object.values(previewUrls).forEach(url => revokeImagePreviewUrl(url))
    setPreviewUrls({})
    console.log('🗑️ 聊天记录已清空')
  }

  const handleClearServerHistory = async () => {
    if (!interviewId) {
      console.warn('没有当前学习记录ID，无法清空服务器历史')
      return
    }

    try {
      console.log('🗑️ 开始清空服务器中的历史对话内容...')
      await dispatch(clearInterviewLLMResponses(interviewId)).unwrap()
      console.log('✅ 服务器历史对话内容已清空')
      
      // 同时清空本地聊天记录
      handleClearMessages()
    } catch (error) {
      console.error('❌ 清空服务器历史失败:', error)
      setError('清空服务器历史失败: ' + (error instanceof Error ? error.message : '未知错误'))
    }
  }


  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles = Array.from(files)
      setAttachedFiles(prev => [...prev, ...newFiles])
      
      // 为图片文件创建预览URL - 使用新的工具函数
      newFiles.forEach(file => {
        if (file.type.startsWith('image/')) {
          const url = createImagePreviewUrl(file)
          setPreviewUrls(prev => ({ ...prev, [file.name]: url }))
        }
      })
    }
  }

  const handleRemoveFile = (index: number) => {
    const fileToRemove = attachedFiles[index]
    
    // 清理预览URL - 使用新的工具函数
    if (fileToRemove && fileToRemove.type.startsWith('image/') && previewUrls[fileToRemove.name]) {
      revokeImagePreviewUrl(previewUrls[fileToRemove.name])
      setPreviewUrls(prev => {
        const newUrls = { ...prev }
        delete newUrls[fileToRemove.name]
        return newUrls
      })
    }
    
    setAttachedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const getMessageAvatar = (type: 'user' | 'assistant') => {
    return type === 'user' ? <PersonIcon /> : <PsychologyIcon />
  }

  // 清理预览URL当组件卸载时
  useEffect(() => {
    return () => {
      Object.values(previewUrls).forEach(url => URL.revokeObjectURL(url))
    }
  }, [previewUrls])

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <ImageIcon />
    } else if (file.type.startsWith('audio/')) {
      return <AudioFileIcon />
    }
    return <AttachFileIcon />
  }

  // 使用导入的formatFileSize工具函数

  const handleImageClick = (imageSrc: string) => {
    setExpandedImage(imageSrc)
  }

  const handleCloseExpandedImage = () => {
    setExpandedImage(null)
  }



  return (
    <Box sx={llmChatStyles.mainCard(isFullscreen)}>
      <Box sx={llmChatStyles.cardContent(isFullscreen)}>
        {!isFullscreen && (
          <Box sx={llmChatStyles.headerContainer}>
            <Typography variant="h6" sx={llmChatStyles.headerTitle}>
            AI助手
          </Typography>
          <Chip
            label={isConnected ? '已连接' : '未连接'}
            color={isConnected ? 'success' : 'error'}
            size="small"
              sx={llmChatStyles.connectionChip}
          />
            <IconButton onClick={handleRetry} size="small" sx={llmChatStyles.refreshButton}>
            <RefreshIcon />
          </IconButton>
        </Box>
        )}

        {error && (
          <Alert severity="error" sx={llmChatStyles.errorAlert}>
            {error}
          </Alert>
        )}

        {!isConnected && (
          <Alert severity="warning" sx={llmChatStyles.warningAlert}>
            LLM服务未连接，请确保Ollama正在运行
          </Alert>
        )}

        <Box sx={llmChatStyles.messagesContainer(isFullscreen)}>
          {messages.length === 0 ? (
            <Box sx={llmChatStyles.emptyStateContainer}>
              <PsychologyIcon sx={llmChatStyles.emptyStateIcon} />
              <Typography variant="body2" sx={llmChatStyles.emptyStateText}>
                开始与AI助手对话，获取学习建议和分析
              </Typography>
            </Box>
          ) : (
            <List sx={llmChatStyles.messagesList} onScroll={handleScroll}>
              {messages.map((message) => (
                <ListItem key={message.id} sx={llmChatStyles.messageItem}>
                  <Box sx={llmChatStyles.messageHeader}>
                    <Avatar sx={llmChatStyles.messageAvatar(message.type)}>
                      {getMessageAvatar(message.type)}
                    </Avatar>
                    <Typography variant="caption" color="text.secondary" sx={llmChatStyles.messageTime}>
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </Typography>
                    {message.isStreaming && isGenerating && (
                      <>
                        <CircularProgress size={16} sx={llmChatStyles.loadingIndicator} />
                        <Tooltip title="停止生成">
                          <IconButton
                            size="small"
                            onClick={handleStopGeneration}
                            sx={{
                              ml: 1,
                              color: '#FF3B30',
                              '&:hover': {
                                backgroundColor: 'rgba(255, 59, 48, 0.1)',
                              },
                            }}
                          >
                            <SquareIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Box>
                  <Box sx={llmChatStyles.messageContentContainer}>
                    {message.type === 'assistant' ? (
                      <Box sx={llmChatStyles.markdownContainer} className="markdown-container">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight]}
                          components={{
                            p: ({ children }) => (
                              <Typography variant="body2" sx={llmChatStyles.messageContentText}>
                                {children}
                              </Typography>
                            ),
                            code: ({ children, className }) => {
                              const isInline = !className
                              return isInline ? (
                                <code style={{ 
                                  backgroundColor: 'rgba(0,0,0,0.1)', 
                                  padding: '2px 4px', 
                                  borderRadius: '3px',
                                  fontFamily: 'monospace'
                                }}>
                                  {children}
                                </code>
                              ) : (
                                <pre style={{
                                  backgroundColor: 'rgba(0,0,0,0.05)',
                                  padding: '12px',
                                  borderRadius: '6px',
                                  overflow: 'auto',
                                  margin: '8px 0'
                                }}>
                                  <code className={className}>{children}</code>
                                </pre>
                              )
                            },
                            ul: ({ children }) => (
                              <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol style={{ margin: '8px 0', paddingLeft: '20px' }}>
                                {children}
                              </ol>
                            ),
                            li: ({ children }) => (
                              <li style={{ margin: '4px 0' }}>
                                <Typography variant="body2" sx={llmChatStyles.messageContentText}>
                                  {children}
                                </Typography>
                              </li>
                            ),
                            h1: ({ children }) => (
                              <Typography variant="h6" sx={{ fontWeight: 'bold', margin: '12px 0 8px 0' }}>
                                {children}
                              </Typography>
                            ),
                            h2: ({ children }) => (
                              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', margin: '10px 0 6px 0' }}>
                                {children}
                              </Typography>
                            ),
                            h3: ({ children }) => (
                              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', margin: '8px 0 4px 0' }}>
                                {children}
                              </Typography>
                            ),
                            blockquote: ({ children }) => (
                              <blockquote style={{
                                borderLeft: '4px solid #e0e0e0',
                                paddingLeft: '16px',
                                margin: '8px 0',
                                fontStyle: 'italic',
                                color: '#666'
                              }}>
                                {children}
                              </blockquote>
                            ),
                            table: ({ children }) => (
                              <table style={{
                                borderCollapse: 'collapse',
                                width: '100%',
                                margin: '8px 0',
                                border: '1px solid #e0e0e0'
                              }}>
                                {children}
                              </table>
                            ),
                            th: ({ children }) => (
                              <th style={{
                                border: '1px solid #e0e0e0',
                                padding: '8px',
                                backgroundColor: '#f5f5f5',
                                fontWeight: 'bold'
                              }}>
                                {children}
                              </th>
                            ),
                            td: ({ children }) => (
                              <td style={{
                                border: '1px solid #e0e0e0',
                                padding: '8px'
                              }}>
                                {children}
                              </td>
                            ),
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </Box>
                    ) : (
                      <Box>
                        <Typography variant="body2" sx={llmChatStyles.messageContentText}>
                          {message.content}
                        </Typography>
                        {/* 显示用户上传的图片 */}
                        {message.images && message.images.length > 0 && (
                          <Box sx={llmChatStyles.userImagesContainer}>
                            <Grid container spacing={1} sx={llmChatStyles.userImagesGrid}>
                              {message.images.map((image, index) => {
                                const imageSrc = previewUrls[image.name] || URL.createObjectURL(image)
                                return (
                                  <Grid item key={index}>
                                    <Box 
                                      sx={llmChatStyles.userImageWrapper}
                                      onClick={() => handleImageClick(imageSrc)}
                                    >
                                      <img
                                        src={imageSrc}
                                        alt={image.name}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                          borderRadius: '8px',
                                        }}
                                      />
                                    </Box>
                                  </Grid>
                                )
                              })}
                            </Grid>
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                </ListItem>
              ))}
              <div ref={messagesEndRef} />
            </List>
          )}
        </Box>

        {/* 附件文件显示区域 */}
        {attachedFiles.length > 0 && (
          <Box sx={llmChatStyles.attachmentsContainer}>
            <Typography variant="body2" color="text.secondary" sx={llmChatStyles.attachmentsTitle}>
              已附加文件 ({attachedFiles.length}):
            </Typography>
            <Grid container spacing={1} sx={llmChatStyles.attachmentsGrid}>
              {attachedFiles.map((file, index) => (
                <Grid item xs={6} sm={4} md={3} key={index}>
                  <Card sx={llmChatStyles.attachmentCard}>
                    {file.type.startsWith('image/') && previewUrls[file.name] ? (
                      <CardMedia
                        component="img"
                        height="80"
                        image={previewUrls[file.name]}
                        alt={file.name}
                        sx={{ objectFit: 'cover' }}
                      />
                    ) : (
                      <Box
                        sx={{
                          height: 80,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: 'grey.100',
                        }}
                      >
                        {getFileIcon(file)}
                      </Box>
                    )}
                    <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                      <Typography variant="caption" noWrap title={file.name} sx={{ fontSize: '0.7rem' }}>
                        {file.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem', display: 'block' }}>
                        {formatFileSize(file.size)}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveFile(index)}
                        sx={{
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          backgroundColor: 'rgba(0,0,0,0.5)',
                          color: 'white',
                          width: 20,
                          height: 20,
                          '&:hover': {
                            backgroundColor: 'rgba(0,0,0,0.7)',
                          },
                        }}
                      >
                        <CloseIcon sx={{ fontSize: 12 }} />
                      </IconButton>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* 输入区域 - 仅在全屏模式下显示 */}
        {isFullscreen && (
        <Box sx={llmChatStyles.inputContainer}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入您的问题或使用语音输入..."
            disabled={disabled || !isConnected || isLoading}
            variant="outlined"
            size="small"
            sx={llmChatStyles.inputField}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Box sx={llmChatStyles.inputAdornmentContainer}>
                    {/* 语音录制按钮 */}
                    <Tooltip title={isRecording ? "停止录制" : "开始语音录制"}>
                      <IconButton
                        size="small"
                        onClick={isRecording ? handleStopRecording : handleStartRecording}
                        disabled={disabled || !isConnected || isLoading}
                        sx={llmChatStyles.micButton(isRecording)}
                      >
                        {isRecording ? <StopIcon /> : <MicIcon />}
                      </IconButton>
                    </Tooltip>

                    {/* 文件上传按钮 */}
                    <Tooltip title="上传文件">
                      <IconButton
                        size="small"
                        component="label"
                        disabled={disabled || !isConnected || isLoading}
                        sx={llmChatStyles.fileUploadButton}
                      >
                        <AttachFileIcon />
                        <input
                          type="file"
                          hidden
                          multiple
                          accept="image/*,audio/*,.pdf,.doc,.docx,.txt"
                          onChange={handleFileUpload}
                          style={{ display: 'none' }}
                        />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="outlined"
            onClick={handleClearMessages}
            disabled={messages.length === 0}
            startIcon={<ClearIcon />}
            sx={{ 
              mr: 1,
              minWidth: 'auto',
              px: 2,
              '&:hover': {
                backgroundColor: 'error.light',
                color: 'white',
                borderColor: 'error.main',
              }
            }}
            title="清空当前聊天记录"
          >
            清空
          </Button>
          <Button
            variant="outlined"
            onClick={handleClearServerHistory}
            disabled={!interviewId}
            startIcon={<StorageIcon />}
            sx={{ 
              mr: 1,
              minWidth: 'auto',
              px: 2,
              '&:hover': {
                backgroundColor: 'warning.light',
                color: 'white',
                borderColor: 'warning.main',
              }
            }}
            title="清空服务器中的历史对话内容"
          >
            清空服务器
          </Button>
          <Button
            variant="contained"
            onClick={handleSendMessage}
            disabled={disabled || !isConnected || isLoading || (!inputValue.trim() && attachedFiles.length === 0)}
            startIcon={<SendIcon />}
            sx={llmChatStyles.sendButton}
          >
            发送
          </Button>
        </Box>
        )}
      </Box>

      {/* 图片放大模态框 */}
      {expandedImage && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            cursor: 'pointer',
          }}
          onClick={handleCloseExpandedImage}
        >
          <Box
            sx={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              cursor: 'default',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={expandedImage}
              alt="放大图片"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                borderRadius: '8px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
              }}
            />
            <IconButton
              onClick={handleCloseExpandedImage}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default LLMChat
