import { SxProps, Theme } from '@mui/material/styles'
import { LAYOUT_CONSTANTS } from './layout.constants'

export const llmChatStyles = {
  // 主卡片样式 - Kimi 风格
  mainCard: (isFullscreen: boolean) => ({
    height: isFullscreen ? '100%' : 'auto',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: 'transparent',
    boxShadow: 'none',
    border: 'none',
    borderRadius: 0,
  }) as SxProps<Theme>,

  // 卡片内容样式 - Kimi 风格
  cardContent: (isFullscreen: boolean) => ({
    flex: isFullscreen ? 1 : 'none',
    display: 'flex',
    flexDirection: 'column',
    p: 0,
    overflow: 'hidden',
    maxWidth: '100%',
    width: '100%',
    height: isFullscreen ? '100%' : 'auto',
  }) as SxProps<Theme>,

  // 头部容器样式 - Kimi 风格
  headerContainer: {
    display: 'flex',
    alignItems: 'center',
    mb: 2,
    flexShrink: 0,
    height: '48px',
    px: 2,
    py: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 0, 0, 0.1)',
  } as SxProps<Theme>,

  // 头部标题样式 - Kimi 风格
  headerTitle: {
    flexGrow: 1,
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'text.primary',
  } as SxProps<Theme>,

  // 连接状态芯片样式
  connectionChip: {
    // 默认样式，由 Material-UI 处理
  } as SxProps<Theme>,

  // 刷新按钮样式
  refreshButton: {
    ml: 1,
  } as SxProps<Theme>,

  // 错误提示样式
  errorAlert: {
    mb: 2,
  } as SxProps<Theme>,

  // 警告提示样式
  warningAlert: {
    mb: 2,
  } as SxProps<Theme>,

  // 消息容器样式 - Kimi 风格
  messagesContainer: (isFullscreen: boolean) => {
    const viewportHeight = window.innerHeight
    const appBarHeight = LAYOUT_CONSTANTS.APP_BAR_HEIGHT
    const headerHeight = 48
    const inputAreaHeight = 80
    
    if (isFullscreen) {
      // 全屏模式：视口高度 - AppBar - 头部 - 输入区域
      const calculatedHeight = viewportHeight - appBarHeight - headerHeight - inputAreaHeight
      return {
        height: `${Math.max(200, calculatedHeight)}px`,
        overflow: 'hidden',
        mb: 2,
        flex: 1,
        px: 2,
      } as SxProps<Theme>
    } else {
      // 普通模式：固定高度，不占用所有空间
      return {
        height: '400px',
        overflow: 'auto',
        mb: 2,
        px: 2,
      } as SxProps<Theme>
    }
  },

  // 空状态容器样式
  emptyStateContainer: {
    p: 3,
    textAlign: 'center',
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 空状态图标样式
  emptyStateIcon: {
    fontSize: 48,
    mb: 2,
  } as SxProps<Theme>,

  // 空状态文本样式
  emptyStateText: {
    // 默认样式
  } as SxProps<Theme>,

  // 消息列表样式 - Kimi 风格
  messagesList: {
    overflow: 'auto',
    maxHeight: '100%',
    padding: 0,
    '&::-webkit-scrollbar': {
      width: '4px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      background: 'rgba(0,0,0,0.1)',
      borderRadius: '2px',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      background: 'rgba(0,0,0,0.2)',
    },
  } as SxProps<Theme>,

  // 消息项样式 - Kimi 风格
  messageItem: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    mb: 3,
    px: 0,
    py: 0,
  } as SxProps<Theme>,

  // 消息头部样式 - Kimi 风格
  messageHeader: {
    display: 'flex',
    alignItems: 'center',
    mb: 1,
    width: '100%',
  } as SxProps<Theme>,

  // 消息头像样式 - Kimi 风格
  messageAvatar: (type: 'user' | 'assistant') => ({
    mr: 2,
    width: 32,
    height: 32,
    bgcolor: type === 'user' ? '#007AFF' : '#34C759',
    fontSize: '0.875rem',
  }) as SxProps<Theme>,

  // 消息时间样式 - Kimi 风格
  messageTime: {
    color: 'text.secondary',
    fontSize: '0.75rem',
    ml: 'auto',
  } as SxProps<Theme>,

  // 加载指示器样式
  loadingIndicator: {
    ml: 1,
  } as SxProps<Theme>,

  // 消息内容容器样式 - Kimi 风格
  messageContentContainer: {
    ml: 5,
    width: 'calc(100% - 40px)',
    maxWidth: '100%',
  } as SxProps<Theme>,

  // 消息内容文本样式
  messageContentText: {
    whiteSpace: 'pre-wrap',
  } as SxProps<Theme>,

  // Markdown 容器样式 - Kimi 风格
  markdownContainer: {
    width: '100%',
    lineHeight: 1.6,
    '& p': {
      margin: '8px 0',
      fontSize: '0.95rem',
    },
    '& p:first-of-type': {
      marginTop: 0,
    },
    '& p:last-of-type': {
      marginBottom: 0,
    },
    '& h1, & h2, & h3, & h4, & h5, & h6': {
      marginTop: '16px',
      marginBottom: '8px',
      fontWeight: 600,
    },
    '& ul, & ol': {
      margin: '8px 0',
      paddingLeft: '20px',
    },
    '& li': {
      margin: '4px 0',
    },
    '& code': {
      backgroundColor: 'rgba(0, 0, 0, 0.08)',
      padding: '2px 6px',
      borderRadius: '4px',
      fontSize: '0.9em',
    },
    '& pre': {
      backgroundColor: 'rgba(0, 0, 0, 0.05)',
      padding: '12px',
      borderRadius: '8px',
      overflow: 'auto',
      margin: '12px 0',
    },
  } as SxProps<Theme>,

  // 附件文件显示区域样式
  attachmentsContainer: {
    mb: 2,
    flexShrink: 0,
    px: 2,
  } as SxProps<Theme>,

  // 附件文件标题样式
  attachmentsTitle: {
    color: 'text.secondary',
    mb: 1,
    fontSize: '0.875rem',
  } as SxProps<Theme>,

  // 附件文件网格样式
  attachmentsGrid: {
    // 默认样式
  } as SxProps<Theme>,

  // 附件文件卡片样式
  attachmentCard: {
    position: 'relative',
    borderRadius: '12px',
    border: '1px solid rgba(0, 0, 0, 0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    overflow: 'hidden',
    '&:hover': {
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
      transform: 'translateY(-2px)',
      borderColor: 'rgba(0, 122, 255, 0.3)',
    },
    '& .MuiCardMedia-root': {
      transition: 'transform 0.3s ease',
    },
    '&:hover .MuiCardMedia-root': {
      transform: 'scale(1.05)',
    },
  } as SxProps<Theme>,

  // 附件文件列表样式（保留用于兼容性）
  attachmentsList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
  } as SxProps<Theme>,

  // 附件文件芯片样式（保留用于兼容性）
  attachmentChip: {
    // 默认样式
  } as SxProps<Theme>,

  // 用户图片容器样式
  userImagesContainer: {
    mt: 2,
    mb: 1,
  } as SxProps<Theme>,

  // 用户图片网格样式
  userImagesGrid: {
    // 默认样式
  } as SxProps<Theme>,

  // 用户图片包装器样式
  userImageWrapper: {
    width: 120,
    height: 120,
    borderRadius: '12px',
    overflow: 'hidden',
    border: '2px solid rgba(0, 122, 255, 0.2)',
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: 'pointer',
    position: 'relative',
    '&:hover': {
      borderColor: 'rgba(0, 122, 255, 0.5)',
      transform: 'scale(1.05)',
      boxShadow: '0 6px 20px rgba(0, 122, 255, 0.25)',
    },
    '& img': {
      transition: 'transform 0.3s ease',
    },
    '&:hover img': {
      transform: 'scale(1.1)',
    },
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(45deg, rgba(0, 122, 255, 0.1), rgba(0, 122, 255, 0.05))',
      opacity: 0,
      transition: 'opacity 0.3s ease',
      zIndex: 1,
    },
    '&:hover::before': {
      opacity: 1,
    },
  } as SxProps<Theme>,

  // 输入区域容器样式 - Kimi 风格
  inputContainer: {
    display: 'flex',
    gap: 1,
    alignItems: 'flex-end',
    flexShrink: 0,
    minHeight: '80px',
    px: 2,
    py: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(10px)',
    borderRadius: '12px',
    border: '1px solid rgba(0, 0, 0, 0.1)',
  } as SxProps<Theme>,

  // 输入框样式 - Kimi 风格
  inputField: {
    flex: 1,
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      '& fieldset': {
        border: '1px solid rgba(0, 0, 0, 0.1)',
      },
      '&:hover fieldset': {
        border: '1px solid rgba(0, 0, 0, 0.2)',
      },
      '&.Mui-focused fieldset': {
        border: '2px solid #007AFF',
      },
    },
  } as SxProps<Theme>,

  // 输入框内部容器样式
  inputAdornmentContainer: {
    display: 'flex',
    gap: 0.5,
  } as SxProps<Theme>,

  // 语音录制按钮样式 - Kimi 风格
  micButton: (isRecording: boolean) => ({
    color: isRecording ? '#FF3B30' : '#8E8E93',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: isRecording ? 'rgba(255, 59, 48, 0.1)' : 'rgba(142, 142, 147, 0.1)',
    },
  }) as SxProps<Theme>,

  // 文件上传按钮样式 - Kimi 风格
  fileUploadButton: {
    color: '#8E8E93',
    backgroundColor: 'transparent',
    '&:hover': {
      backgroundColor: 'rgba(142, 142, 147, 0.1)',
    },
  } as SxProps<Theme>,

  // 文件输入样式
  fileInput: {
    display: 'none',
  } as SxProps<Theme>,

  // 发送按钮样式 - Kimi 风格
  sendButton: {
    minWidth: 80,
    height: 40,
    borderRadius: '8px',
    backgroundColor: '#007AFF',
    color: 'white',
    fontWeight: 600,
    '&:hover': {
      backgroundColor: '#0056CC',
    },
    '&:disabled': {
      backgroundColor: '#8E8E93',
      color: 'white',
    },
  } as SxProps<Theme>,
}
