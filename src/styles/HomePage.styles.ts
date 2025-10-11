import { SxProps, Theme } from '@mui/material/styles'
import { LAYOUT_CONSTANTS } from './layout.constants'

export const homePageStyles = {
  // 主容器样式
  mainContainer: {
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px)`,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
    },
  } as SxProps<Theme>,

  // 内容容器样式
  contentContainer: {
    position: 'relative',
    zIndex: 1,
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px)`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } as SxProps<Theme>,

  // 头部区域样式
  headerContainer: {
    py: 2,
    textAlign: 'center',
    flexShrink: 0,
    height: `${LAYOUT_CONSTANTS.HEADER_HEIGHT}px`,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  } as SxProps<Theme>,

  // 主标题样式
  mainTitle: {
    color: 'white',
    fontWeight: 700,
    mb: 1,
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
    fontSize: '2rem',
  } as SxProps<Theme>,

  // 副标题样式
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    maxWidth: 600,
    mx: 'auto',
    mb: 0,
    fontSize: '1rem',
  } as SxProps<Theme>,

  // 开始学习卡片容器
  startInterviewContainer: {
    textAlign: 'center',
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  } as SxProps<Theme>,

  // 开始学习卡片
  startInterviewCard: {
    p: 6,
    borderRadius: 4,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    maxWidth: 500,
    mx: 'auto',
  } as SxProps<Theme>,

  // 开始学习头像
  startInterviewAvatar: {
    width: 80,
    height: 80,
    mx: 'auto',
    mb: 3,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  } as SxProps<Theme>,

  // 开始学习标题
  startInterviewTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 开始学习描述
  startInterviewDescription: {
    mb: 4,
  } as SxProps<Theme>,

  // 开始学习按钮
  startInterviewButton: {
    py: 1.5,
    px: 4,
    fontSize: '1.1rem',
    borderRadius: 3,
  } as SxProps<Theme>,

  // 学习进行中容器
  interviewContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px - ${LAYOUT_CONSTANTS.HEADER_HEIGHT}px)`,
  } as SxProps<Theme>,

  // 网格容器
  gridContainer: {
    flex: 1,
    overflow: 'hidden',
    height: '100%',
  } as SxProps<Theme>,

  // 学习信息卡片
  interviewInfoCard: {
    p: 3,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    height: '150px',
    overflow: 'hidden',
  } as SxProps<Theme>,

  // 学习信息头部
  interviewInfoHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    mb: 3,
  } as SxProps<Theme>,

  // 学习信息左侧
  interviewInfoLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // 学习信息头像
  interviewInfoAvatar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  } as SxProps<Theme>,

  // 学习信息标题
  interviewInfoTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 学习信息时间
  interviewInfoTime: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 学习状态芯片
  interviewStatusChip: {
    fontWeight: 500,
  } as SxProps<Theme>,

  // 学习进度容器
  interviewProgressContainer: {
    mb: 2,
  } as SxProps<Theme>,

  // 学习进度头部
  interviewProgressHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    mb: 1,
  } as SxProps<Theme>,

  // 学习进度图标
  interviewProgressIcon: {
    fontSize: 16,
    color: 'primary.main',
  } as SxProps<Theme>,

  // 学习进度文本
  interviewProgressText: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 学习进度条
  interviewProgressBar: {
    height: 6,
    borderRadius: 3,
    background: 'rgba(0,0,0,0.1)',
    '& .MuiLinearProgress-bar': {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
  } as SxProps<Theme>,

  // 学习备注容器
  interviewNotesContainer: {
    mt: 2,
    p: 2,
    background: 'rgba(0,0,0,0.02)',
    borderRadius: 2,
  } as SxProps<Theme>,

  // 学习备注文本
  interviewNotesText: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // AI助手卡片
  aiAssistantCard: {
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px - ${LAYOUT_CONSTANTS.HEADER_HEIGHT}px - 200px )`,
    overflow: 'hidden',
    marginTop: '0px', // 为固定header留出空间
  } as SxProps<Theme>,

  // AI助手头部
  aiAssistantHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    mb: 2,
    flexShrink: 0,
    height: '60px',
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
    padding: '0 16px', // 添加左右内边距
  } as SxProps<Theme>,

  // AI助手左侧
  aiAssistantLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // AI助手头像
  aiAssistantAvatar: {
    background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  } as SxProps<Theme>,

  // AI助手标题
  aiAssistantTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // AI助手描述
  aiAssistantDescription: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 放大按钮
  fullscreenButton: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 全屏模式容器
  fullscreenContainer: {
    flex: 1,
    overflow: 'hidden',
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px - 60px)`,
  } as SxProps<Theme>,

  // 全屏模式卡片
  fullscreenCard: {
    p: 2,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px)`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } as SxProps<Theme>,

  // 全屏模式头部
  fullscreenHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    mb: 2,
    flexShrink: 0,
    height: '60px',
  } as SxProps<Theme>,

  // 全屏模式左侧
  fullscreenLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // 全屏模式头像
  fullscreenAvatar: {
    background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
  } as SxProps<Theme>,

  // 全屏模式标题
  fullscreenTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 全屏模式描述
  fullscreenDescription: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 退出全屏按钮
  exitFullscreenButton: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 对话框样式
  dialogPaper: {
    borderRadius: 3,
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  } as SxProps<Theme>,

  // 对话框标题
  dialogTitle: {
    textAlign: 'center',
    pb: 1,
  } as SxProps<Theme>,

  // 对话框标题容器
  dialogTitleContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // 对话框头像
  dialogAvatar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  } as SxProps<Theme>,

  // 对话框标题文本
  dialogTitleText: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 对话框内容
  dialogContent: {
    pt: 2,
  } as SxProps<Theme>,

  // 对话框错误提示
  dialogError: {
    mb: 3,
    borderRadius: 2,
  } as SxProps<Theme>,

  // 对话框输入框
  dialogTextField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
    },
  } as SxProps<Theme>,

  // 对话框说明文本
  dialogDescription: {
    mt: 2,
    textAlign: 'center',
  } as SxProps<Theme>,

  // 对话框按钮容器
  dialogActions: {
    p: 3,
    pt: 1,
  } as SxProps<Theme>,

  // 对话框按钮
  dialogButton: {
    borderRadius: 2,
  } as SxProps<Theme>,
}
