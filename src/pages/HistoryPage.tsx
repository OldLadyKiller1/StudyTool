import React, { useState } from 'react'
import {
  Box,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  List,
  ListItem,
  ListItemText,
  Container,
  Paper,
  Avatar,
  Fade,
  Slide,
} from '@mui/material'
import {
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  History as HistoryIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { deleteInterview, setCurrentInterview } from '@/store/slices/interviewSlice'
import { InterviewRecord } from '@/types'
import TagFilter from '@/components/common/TagFilter'
import { historyPageStyles } from '@/styles/HistoryPage.styles'

/**
 * 历史记录页面组件
 */
const HistoryPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { interviews, tagFilter } = useAppSelector((state) => state.interview)
  
  const [selectedInterview, setSelectedInterview] = useState<InterviewRecord | null>(null)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [interviewToDelete, setInterviewToDelete] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 过滤学习记录
  const filteredInterviews = interviews.filter(interview => {
    // 搜索文本匹配
    const matchesSearch = tagFilter.searchText === '' || 
      interview.title.toLowerCase().includes(tagFilter.searchText.toLowerCase()) ||
      interview.notes.toLowerCase().includes(tagFilter.searchText.toLowerCase())
    
    // 状态匹配
    const matchesStatus = tagFilter.status === 'all' || interview.status === tagFilter.status
    
    // 标签匹配
    const matchesTags = tagFilter.selectedTags.length === 0 || 
      tagFilter.selectedTags.every(tag => interview.tags.includes(tag))
    
    return matchesSearch && matchesStatus && matchesTags
  })

  const handleDeleteInterview = async (interviewId: string) => {
    try {
      await dispatch(deleteInterview(interviewId)).unwrap()
      setDeleteDialog(false)
      setInterviewToDelete(null)
      setError(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : '删除失败')
    }
  }

  const handleViewInterview = (interview: InterviewRecord) => {
    setSelectedInterview(interview)
  }

  const handleContinueInterview = (interview: InterviewRecord) => {
    if (interview.status === 'in-progress') {
      dispatch(setCurrentInterview(interview))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-progress':
        return 'warning'
      case 'completed':
        return 'success'
      case 'cancelled':
        return 'error'
      default:
        return 'default'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'in-progress':
        return '进行中'
      case 'completed':
        return '已完成'
      case 'cancelled':
        return '已取消'
      default:
        return '待开始'
    }
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}分钟`
    }
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}小时${remainingMinutes}分钟`
  }

  return (
    <Box sx={historyPageStyles.mainContainer}>
      <Container maxWidth="lg" sx={historyPageStyles.contentContainer}>
        {/* 头部区域 */}
        <Fade in timeout={800}>
          <Box sx={historyPageStyles.headerContainer}>
            <Typography variant="h2" sx={historyPageStyles.mainTitle}>
              学习历史
            </Typography>
            <Typography variant="h6" sx={historyPageStyles.subtitle}>
              查看和管理您的学习记录，追踪学习进度
            </Typography>
          </Box>
        </Fade>

        {/* 搜索和过滤 */}
        <Slide direction="up" in timeout={1000}>
          <Box>
            <TagFilter
              onFilterChange={() => {}}
              showStatusFilter={true}
              showSearchFilter={true}
              showTagFilter={true}
            />
            
            <Paper elevation={12} sx={historyPageStyles.searchFilterCard}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  找到 {filteredInterviews.length} 条记录
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  共 {interviews.length} 条记录
                </Typography>
              </Box>
            </Paper>
          </Box>
        </Slide>

        {/* 学习记录列表 */}
        {filteredInterviews.length === 0 ? (
          <Slide direction="up" in timeout={1200}>
            <Paper elevation={12} sx={historyPageStyles.emptyStateCard}>
              <Avatar sx={historyPageStyles.emptyStateAvatar}>
                <HistoryIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom sx={historyPageStyles.emptyStateTitle}>
                {tagFilter.searchText || tagFilter.status !== 'all' || tagFilter.selectedTags.length > 0 ? '没有找到匹配的学习记录' : '还没有学习记录'}
              </Typography>
              <Typography variant="body1" sx={historyPageStyles.emptyStateDescription}>
                {tagFilter.searchText || tagFilter.status !== 'all' || tagFilter.selectedTags.length > 0
                  ? '尝试调整搜索条件或筛选器' 
                  : '开始您的第一次学习记录'}
              </Typography>
            </Paper>
          </Slide>
        ) : (
          <Slide direction="up" in timeout={1200}>
            <Grid container spacing={4}>
              {filteredInterviews.map((interview) => (
                <Grid item xs={12} md={6} lg={4} key={interview.id}>
                  <Paper elevation={8} sx={historyPageStyles.interviewCard}>
                    <Box sx={historyPageStyles.interviewCardContent}>
                      <Box sx={historyPageStyles.interviewCardHeader}>
                        <Typography variant="h6" noWrap sx={historyPageStyles.interviewCardTitle}>
                          {interview.title}
                        </Typography>
                        <Chip
                          label={getStatusText(interview.status)}
                          color={getStatusColor(interview.status)}
                          size="small"
                          sx={historyPageStyles.interviewStatusChip}
                        />
                      </Box>
                      
                      <Typography variant="body2" sx={historyPageStyles.interviewInfoText}>
                        日期: {new Date(interview.date).toLocaleDateString()}
                      </Typography>
                      
                      <Typography variant="body2" sx={historyPageStyles.interviewInfoText}>
                        时长: {formatDuration(interview.duration)}
                      </Typography>
                      
                      <Typography variant="body2" sx={historyPageStyles.interviewInfoText}>
                        创建时间: {new Date(interview.createdAt).toLocaleString()}
                      </Typography>
                      
                      {interview.notes && (
                        <Typography variant="body2" sx={historyPageStyles.interviewNotes}>
                          {interview.notes.length > 100 
                            ? `${interview.notes.substring(0, 100)}...` 
                            : interview.notes}
                        </Typography>
                      )}
                      
                      {/* 标签显示 */}
                      {interview.tags && interview.tags.length > 0 && (
                        <Box sx={{ mt: 1, mb: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                            标签:
                          </Typography>
                          {interview.tags.map((tag, index) => (
                            <Chip
                              key={index}
                              label={tag}
                              size="small"
                              variant="outlined"
                              sx={{
                                mr: 0.5,
                                mb: 0.5,
                                fontSize: '0.75rem',
                                height: '20px',
                              }}
                            />
                          ))}
                        </Box>
                      )}
                      
                      <Box sx={historyPageStyles.interviewStatsContainer}>
                        <Chip
                          label={`${interview.audioTranscriptions.length} 条转录`}
                          size="small"
                          variant="outlined"
                          sx={historyPageStyles.interviewStatsChip}
                        />
                        <Chip
                          label={`${interview.llmResponses.length} 条AI响应`}
                          size="small"
                          variant="outlined"
                          sx={historyPageStyles.interviewStatsChip}
                        />
                        <Chip
                          label={`${interview.images.length} 张图片`}
                          size="small"
                          variant="outlined"
                          sx={historyPageStyles.interviewStatsChip}
                        />
                      </Box>
                    </Box>
                    
                    <Box sx={historyPageStyles.interviewActionsContainer}>
                      <Button
                        size="small"
                        startIcon={<VisibilityIcon />}
                        onClick={() => handleViewInterview(interview)}
                        sx={historyPageStyles.interviewActionButton}
                      >
                        查看
                      </Button>
                      
                      {interview.status === 'in-progress' && (
                        <Button
                          size="small"
                          color="primary"
                          onClick={() => handleContinueInterview(interview)}
                          sx={historyPageStyles.interviewActionButton}
                        >
                          继续
                        </Button>
                      )}
                      
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => {
                          setInterviewToDelete(interview.id)
                          setDeleteDialog(true)
                        }}
                        sx={historyPageStyles.interviewActionButton}
                      >
                        删除
                      </Button>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Slide>
        )}
      </Container>

      {/* 学习详情对话框 */}
      <Dialog
          open={!!selectedInterview}
          onClose={() => setSelectedInterview(null)}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: historyPageStyles.detailDialogPaper
          }}
        >
        {selectedInterview && (
          <>
            <DialogTitle sx={historyPageStyles.detailDialogTitle}>
              <Box sx={historyPageStyles.detailDialogTitleContainer}>
                <Avatar sx={historyPageStyles.detailDialogAvatar}>
                  <HistoryIcon />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={historyPageStyles.detailDialogTitleText}>
                    {selectedInterview.title}
                  </Typography>
                  <Chip
                    label={getStatusText(selectedInterview.status)}
                    color={getStatusColor(selectedInterview.status)}
                    size="small"
                    sx={historyPageStyles.detailDialogStatusChip}
                  />
                </Box>
              </Box>
            </DialogTitle>
            <DialogContent sx={historyPageStyles.detailDialogContent}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper elevation={2} sx={historyPageStyles.detailInfoCard}>
                    <Typography variant="subtitle1" gutterBottom sx={historyPageStyles.detailCardTitle}>
                      基本信息
                    </Typography>
                    <Box sx={historyPageStyles.detailInfoContainer}>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>日期:</strong> {new Date(selectedInterview.date).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>时长:</strong> {formatDuration(selectedInterview.duration)}
                      </Typography>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>创建时间:</strong> {new Date(selectedInterview.createdAt).toLocaleString()}
                      </Typography>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>更新时间:</strong> {new Date(selectedInterview.updatedAt).toLocaleString()}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Paper elevation={2} sx={historyPageStyles.detailStatsCard}>
                    <Typography variant="subtitle1" gutterBottom sx={historyPageStyles.detailStatsCardTitle}>
                      统计信息
                    </Typography>
                    <Box sx={historyPageStyles.detailInfoContainer}>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>音频转录:</strong> {selectedInterview.audioTranscriptions.length} 条
                      </Typography>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>AI响应:</strong> {selectedInterview.llmResponses.length} 条
                      </Typography>
                      <Typography variant="body2" sx={historyPageStyles.detailInfoText}>
                        <strong>图片:</strong> {selectedInterview.images.length} 张
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
                
                {selectedInterview.notes && (
                  <Grid item xs={12}>
                    <Paper elevation={2} sx={historyPageStyles.detailNotesCard}>
                      <Typography variant="subtitle1" gutterBottom sx={historyPageStyles.detailNotesCardTitle}>
                        备注
                      </Typography>
                      <Typography variant="body2">
                        {selectedInterview.notes}
                      </Typography>
                    </Paper>
                  </Grid>
                )}
                
                {selectedInterview.audioTranscriptions.length > 0 && (
                  <Grid item xs={12}>
                    <Paper elevation={2} sx={historyPageStyles.detailTranscriptionCard}>
                      <Typography variant="subtitle1" gutterBottom sx={historyPageStyles.detailTranscriptionCardTitle}>
                        音频转录
                      </Typography>
                      <List dense>
                        {selectedInterview.audioTranscriptions.map((transcription, index) => (
                          <ListItem key={index} sx={{ px: 0 }}>
                            <ListItemText
                              primary={transcription.text}
                              secondary={`${new Date(transcription.timestamp).toLocaleString()} - ${transcription.speaker}`}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Paper>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions sx={historyPageStyles.detailDialogActions}>
              <Button 
                onClick={() => setSelectedInterview(null)}
                sx={historyPageStyles.detailDialogButton}
              >
                关闭
              </Button>
              {selectedInterview.status === 'in-progress' && (
                <Button
                  variant="contained"
                  onClick={() => {
                    handleContinueInterview(selectedInterview)
                    setSelectedInterview(null)
                  }}
                  sx={historyPageStyles.detailDialogButton}
                >
                  继续学习
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog 
          open={deleteDialog} 
          onClose={() => setDeleteDialog(false)}
          PaperProps={{
            sx: historyPageStyles.deleteDialogPaper
          }}
        >
          <DialogTitle sx={historyPageStyles.deleteDialogTitle}>
            <Box sx={historyPageStyles.deleteDialogTitleContainer}>
              <Avatar sx={historyPageStyles.deleteDialogAvatar}>
                <DeleteIcon />
              </Avatar>
              <Typography variant="h5" sx={historyPageStyles.deleteDialogTitleText}>
                确认删除
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={historyPageStyles.deleteDialogContent}>
            {error && (
              <Alert severity="error" sx={historyPageStyles.deleteDialogError}>
                {error}
              </Alert>
            )}
            <Typography variant="body1" sx={historyPageStyles.deleteDialogConfirmText}>
              确定要删除这个学习记录吗？此操作不可撤销。
            </Typography>
          </DialogContent>
          <DialogActions sx={historyPageStyles.deleteDialogActions}>
            <Button 
              onClick={() => setDeleteDialog(false)}
              sx={historyPageStyles.deleteDialogButton}
            >
              取消
            </Button>
            <Button
              color="error"
              variant="contained"
              onClick={() => interviewToDelete && handleDeleteInterview(interviewToDelete)}
              sx={historyPageStyles.deleteDialogButton}
            >
              删除
            </Button>
          </DialogActions>
      </Dialog>
    </Box>
  )
}

export default HistoryPage
