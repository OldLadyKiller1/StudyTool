import { SxProps, Theme } from '@mui/material/styles'
import { LAYOUT_CONSTANTS } from './layout.constants'

export const historyPageStyles = {
  // 主容器样式
  mainContainer: {
    height: `calc(100vh - ${LAYOUT_CONSTANTS.APP_BAR_HEIGHT}px)`,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    position: 'relative',
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="10" cy="10" r="1.5"/%3E%3Ccircle cx="50" cy="50" r="1.5"/%3E%3C/g%3E%3C/svg%3E")',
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
  } as SxProps<Theme>,

  // 主标题样式
  mainTitle: {
    color: 'white',
    fontWeight: 700,
    mb: 2,
    textShadow: '0 2px 4px rgba(0,0,0,0.3)',
  } as SxProps<Theme>,

  // 副标题样式
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    maxWidth: 600,
    mx: 'auto',
    mb: 4,
  } as SxProps<Theme>,

  // 搜索过滤卡片样式
  searchFilterCard: {
    p: 3,
    mb: 4,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
  } as SxProps<Theme>,

  // 搜索输入框样式
  searchTextField: {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
    },
  } as SxProps<Theme>,

  // 状态筛选器容器样式
  statusFilterContainer: {
    display: 'flex',
    gap: 1,
    flexWrap: 'wrap',
  } as SxProps<Theme>,

  // 状态芯片样式
  statusChip: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 空状态卡片样式
  emptyStateCard: {
    p: 6,
    textAlign: 'center',
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
  } as SxProps<Theme>,

  // 空状态头像样式
  emptyStateAvatar: {
    width: 80,
    height: 80,
    mx: 'auto',
    mb: 3,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  } as SxProps<Theme>,

  // 空状态标题样式
  emptyStateTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 空状态描述样式
  emptyStateDescription: {
    color: 'text.secondary',
  } as SxProps<Theme>,

  // 学习记录卡片样式
  interviewCard: {
    borderRadius: 3,
    background: 'rgba(255,255,255,0.95)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
    },
  } as SxProps<Theme>,

  // 学习记录卡片内容样式
  interviewCardContent: {
    p: 3,
  } as SxProps<Theme>,

  // 学习记录头部样式
  interviewCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    mb: 2,
  } as SxProps<Theme>,

  // 学习记录标题样式
  interviewCardTitle: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 学习记录状态芯片样式
  interviewStatusChip: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 学习记录信息文本样式
  interviewInfoText: {
    color: 'text.secondary',
    gutterBottom: true,
  } as SxProps<Theme>,

  // 学习记录备注样式
  interviewNotes: {
    mt: 1,
  } as SxProps<Theme>,

  // 学习记录统计芯片容器样式
  interviewStatsContainer: {
    mt: 2,
    display: 'flex',
    gap: 1,
    flexWrap: 'wrap',
  } as SxProps<Theme>,

  // 学习记录统计芯片样式
  interviewStatsChip: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 学习记录操作按钮容器样式
  interviewActionsContainer: {
    p: 2,
    pt: 0,
    display: 'flex',
    gap: 1,
    flexWrap: 'wrap',
  } as SxProps<Theme>,

  // 学习记录操作按钮样式
  interviewActionButton: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 详情对话框样式
  detailDialogPaper: {
    borderRadius: 3,
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  } as SxProps<Theme>,

  // 详情对话框标题样式
  detailDialogTitle: {
    textAlign: 'center',
    pb: 1,
  } as SxProps<Theme>,

  // 详情对话框标题容器样式
  detailDialogTitleContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // 详情对话框头像样式
  detailDialogAvatar: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  } as SxProps<Theme>,

  // 详情对话框标题文本样式
  detailDialogTitleText: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 详情对话框状态芯片样式
  detailDialogStatusChip: {
    borderRadius: 2,
    mt: 1,
  } as SxProps<Theme>,

  // 详情对话框内容样式
  detailDialogContent: {
    pt: 2,
  } as SxProps<Theme>,

  // 详情信息卡片样式
  detailInfoCard: {
    p: 2,
    borderRadius: 2,
    background: 'rgba(102, 126, 234, 0.05)',
    border: '1px solid rgba(102, 126, 234, 0.1)',
  } as SxProps<Theme>,

  // 详情统计卡片样式
  detailStatsCard: {
    p: 2,
    borderRadius: 2,
    background: 'rgba(118, 75, 162, 0.05)',
    border: '1px solid rgba(118, 75, 162, 0.1)',
  } as SxProps<Theme>,

  // 详情备注卡片样式
  detailNotesCard: {
    p: 2,
    borderRadius: 2,
    background: 'rgba(76, 175, 80, 0.05)',
    border: '1px solid rgba(76, 175, 80, 0.1)',
  } as SxProps<Theme>,

  // 详情转录卡片样式
  detailTranscriptionCard: {
    p: 2,
    borderRadius: 2,
    background: 'rgba(255, 152, 0, 0.05)',
    border: '1px solid rgba(255, 152, 0, 0.1)',
  } as SxProps<Theme>,

  // 详情卡片标题样式
  detailCardTitle: {
    fontWeight: 600,
    color: '#667eea',
  } as SxProps<Theme>,

  // 详情统计卡片标题样式
  detailStatsCardTitle: {
    fontWeight: 600,
    color: '#764ba2',
  } as SxProps<Theme>,

  // 详情备注卡片标题样式
  detailNotesCardTitle: {
    fontWeight: 600,
    color: '#4caf50',
  } as SxProps<Theme>,

  // 详情转录卡片标题样式
  detailTranscriptionCardTitle: {
    fontWeight: 600,
    color: '#ff9800',
  } as SxProps<Theme>,

  // 详情信息容器样式
  detailInfoContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 1,
  } as SxProps<Theme>,

  // 详情信息文本样式
  detailInfoText: {
    // 默认样式
  } as SxProps<Theme>,

  // 详情对话框操作按钮样式
  detailDialogActions: {
    p: 3,
    pt: 1,
  } as SxProps<Theme>,

  // 详情对话框按钮样式
  detailDialogButton: {
    borderRadius: 2,
  } as SxProps<Theme>,

  // 删除对话框样式
  deleteDialogPaper: {
    borderRadius: 3,
    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
  } as SxProps<Theme>,

  // 删除对话框标题样式
  deleteDialogTitle: {
    textAlign: 'center',
    pb: 1,
  } as SxProps<Theme>,

  // 删除对话框标题容器样式
  deleteDialogTitleContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  } as SxProps<Theme>,

  // 删除对话框头像样式
  deleteDialogAvatar: {
    background: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
  } as SxProps<Theme>,

  // 删除对话框标题文本样式
  deleteDialogTitleText: {
    fontWeight: 600,
  } as SxProps<Theme>,

  // 删除对话框内容样式
  deleteDialogContent: {
    pt: 2,
  } as SxProps<Theme>,

  // 删除对话框错误提示样式
  deleteDialogError: {
    mb: 2,
    borderRadius: 2,
  } as SxProps<Theme>,

  // 删除对话框确认文本样式
  deleteDialogConfirmText: {
    textAlign: 'center',
  } as SxProps<Theme>,

  // 删除对话框操作按钮样式
  deleteDialogActions: {
    p: 3,
    pt: 1,
  } as SxProps<Theme>,

  // 删除对话框按钮样式
  deleteDialogButton: {
    borderRadius: 2,
  } as SxProps<Theme>,
}
