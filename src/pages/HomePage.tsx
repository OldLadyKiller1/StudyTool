import React, { useState } from 'react'
import {
  Box,
  Grid,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  Fade,
  Slide,
  Container,
  Paper,
  Avatar,
  LinearProgress,
} from '@mui/material'
import {
  Add as AddIcon,
  Psychology as PsychologyIcon,
  Work as WorkIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { createInterview } from '@/store/slices/interviewSlice'
import { setCurrentInterview } from '@/store/slices/interviewSlice'
import LLMChat from '@/components/llm/LLMChat'
import TagSelector from '@/components/common/TagSelector'
import { homePageStyles } from '@/styles/HomePage.styles'

/**
 * 首页组件
 */
const HomePage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { currentInterview, isLoading } = useAppSelector((state) => state.interview)
  
  const [newInterviewDialog, setNewInterviewDialog] = useState(false)
  const [interviewTitle, setInterviewTitle] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isAIFullscreen, setIsAIFullscreen] = useState(false)

  const handleCreateInterview = async () => {
    if (!interviewTitle.trim()) {
      setError('请输入学习标题')
      return
    }

    try {
      const interview = await dispatch(createInterview({
        title: interviewTitle.trim(),
        date: new Date().toISOString().split('T')[0],
        duration: 0,
        status: 'in-progress',
        notes: '',
        images: [],
        audioTranscriptions: [],
        llmResponses: [],
        tags: selectedTags,
      })).unwrap()

      dispatch(setCurrentInterview(interview))
      setNewInterviewDialog(false)
      setInterviewTitle('')
      setSelectedTags([])
      setError(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : '创建学习记录失败')
    }
  }

  const handleStartNewInterview = () => {
    setNewInterviewDialog(true)
  }

  const handleCloseDialog = () => {
    setNewInterviewDialog(false)
    setInterviewTitle('')
    setSelectedTags([])
    setError(null)
  }

  const handleToggleAIFullscreen = () => {
    setIsAIFullscreen(!isAIFullscreen)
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

  return (
    <Box sx={homePageStyles.mainContainer}>
      <Container maxWidth="lg" sx={homePageStyles.contentContainer}>
        {/* 头部区域 */}
        {!isAIFullscreen && (
          <Fade in timeout={800}>
                        <Box sx={homePageStyles.headerContainer}>
              <Typography variant="h2" sx={homePageStyles.mainTitle}>
                智能学习助手
              </Typography>
              <Typography variant="h6" sx={homePageStyles.subtitle}>
                使用AI技术和语音识别，让学习更加高效和专业
              </Typography>
            </Box>
          </Fade>
        )}

      {!currentInterview ? (
          <Slide direction="up" in timeout={1000}>
                        <Box sx={homePageStyles.startInterviewContainer}>
              <Paper elevation={24} sx={homePageStyles.startInterviewCard}>
                <Avatar sx={homePageStyles.startInterviewAvatar}>
                  <WorkIcon sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h5" gutterBottom sx={homePageStyles.startInterviewTitle}>
                  开始新的学习
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={homePageStyles.startInterviewDescription}>
                  创建新的学习记录，体验智能化的学习流程
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={handleStartNewInterview}
                  disabled={isLoading}
                  sx={homePageStyles.startInterviewButton}
                >
                  {isLoading ? '创建中...' : '开始新学习'}
                </Button>
              </Paper>
            </Box>
          </Slide>
      ) : (
          <Slide direction="up" in timeout={1200}>
            <Box sx={homePageStyles.interviewContainer}>
              {!isAIFullscreen ? (
                <Grid container spacing={4} sx={homePageStyles.gridContainer}>
          {/* 学习信息卡片 */}
          <Grid item xs={12}>
                                        <Paper elevation={12} sx={homePageStyles.interviewInfoCard}>
                      <Box sx={homePageStyles.interviewInfoHeader}>
                        <Box sx={homePageStyles.interviewInfoLeft}>
                          <Avatar sx={homePageStyles.interviewInfoAvatar}>
                            <WorkIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="h5" sx={homePageStyles.interviewInfoTitle}>
                              {currentInterview.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={homePageStyles.interviewInfoTime}>
                              {new Date(currentInterview.createdAt).toLocaleString()}
                            </Typography>
                          </Box>
                        </Box>
                        <Chip
                          label={getStatusText(currentInterview.status)}
                          color={getStatusColor(currentInterview.status)}
                          size="medium"
                          sx={homePageStyles.interviewStatusChip}
                        />
                      </Box>
                      
                      {currentInterview.status === 'in-progress' && (
                        <Box sx={homePageStyles.interviewProgressContainer}>
                          <Box sx={homePageStyles.interviewProgressHeader}>
                            <ScheduleIcon sx={homePageStyles.interviewProgressIcon} />
                            <Typography variant="body2" color="text.secondary" sx={homePageStyles.interviewProgressText}>
                              学习进行中
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="indeterminate"
                            sx={homePageStyles.interviewProgressBar}
                          />
                        </Box>
                      )}

                      {currentInterview.notes && (
                        <Box sx={homePageStyles.interviewNotesContainer}>
                          <Typography variant="body2" color="text.secondary" sx={homePageStyles.interviewNotesText}>
                            <strong>备注:</strong> {currentInterview.notes}
                          </Typography>
                        </Box>
                      )}
                    </Paper>
          </Grid>

          {/* AI助手 */}
          <Grid item xs={12}>
            <Paper elevation={8} sx={homePageStyles.aiAssistantCard}>
              <Box sx={homePageStyles.aiAssistantHeader}>
                <Box sx={homePageStyles.aiAssistantLeft}>
                  <Avatar sx={homePageStyles.aiAssistantAvatar}>
                    <PsychologyIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={homePageStyles.aiAssistantTitle}>
                      AI 智能助手
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={homePageStyles.aiAssistantDescription}>
                      基于学习内容的智能分析和建议
                    </Typography>
                  </Box>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleToggleAIFullscreen}
                  sx={homePageStyles.fullscreenButton}
                >
                  {isAIFullscreen ? '缩小' : '放大'}
                </Button>
              </Box>
              <div style={{marginTop: '60px'}}>
                <LLMChat
                  interviewId={currentInterview.id}
                  context={{
                    interviewTitle: currentInterview.title,
                    transcriptions: currentInterview.audioTranscriptions.map(t => t.text),
                    images: currentInterview.images,
                  }}
                  disabled={currentInterview.status !== 'in-progress'}
                />
              </div>
            
            </Paper>
          </Grid>
        </Grid>
              ) : (
                /* 全屏AI助手模式 */
                <Paper elevation={8} sx={homePageStyles.fullscreenCard}>
                  <Box sx={homePageStyles.fullscreenHeader}>
                    <Box sx={homePageStyles.fullscreenLeft}>
                      <Avatar sx={homePageStyles.fullscreenAvatar}>
                        <PsychologyIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={homePageStyles.fullscreenTitle}>
                          AI 智能助手 - 全屏模式
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={homePageStyles.fullscreenDescription}>
                          基于学习内容的智能分析和建议
                        </Typography>
                      </Box>
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleToggleAIFullscreen}
                      sx={homePageStyles.exitFullscreenButton}
                    >
                      {isAIFullscreen ? '缩小' : '放大'}
                    </Button>
                  </Box>
                  <Box sx={homePageStyles.fullscreenContainer}>
                    <LLMChat
                      interviewId={currentInterview.id}
                      context={{
                        interviewTitle: currentInterview.title,
                        transcriptions: currentInterview.audioTranscriptions.map(t => t.text),
                        images: currentInterview.images,
                      }}
                      disabled={currentInterview.status !== 'in-progress'}
                      isFullscreen={true}
                    />
                  </Box>
                </Paper>
              )}
            </Box>
          </Slide>
        )}
      </Container>

      {/* 创建新学习对话框 */}
      <Dialog 
        open={newInterviewDialog} 
        onClose={handleCloseDialog} 
        maxWidth="sm" 
        fullWidth
        PaperProps={{ sx: homePageStyles.dialogPaper }}
      >
        <DialogTitle sx={homePageStyles.dialogTitle}>
          <Box sx={homePageStyles.dialogTitleContainer}>
            <Avatar sx={homePageStyles.dialogAvatar}>
              <AddIcon />
            </Avatar>
            <Typography variant="h5" sx={homePageStyles.dialogTitleText}>
              开始新学习
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={homePageStyles.dialogContent}>
          {error && (
            <Alert severity="error" sx={homePageStyles.dialogError}>
              {error}
            </Alert>
          )}
          <TextField
            autoFocus
            margin="dense"
            label="学习标题"
            fullWidth
            variant="outlined"
            value={interviewTitle}
            onChange={(e) => setInterviewTitle(e.target.value)}
            placeholder="例如: 前端开发工程师学习"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCreateInterview()
              }
            }}
            sx={homePageStyles.dialogTextField}
          />
          
          <Box sx={{ mt: 2, mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              添加标签（可选）:
            </Typography>
            <TagSelector
              selectedTags={selectedTags}
              onTagsChange={setSelectedTags}
              placeholder="选择或添加标签，如：编程、语言、技能等"
              allowCreate={true}
              maxTags={5}
            />
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={homePageStyles.dialogDescription}>
            输入学习标题后，系统将为您创建新的学习记录
          </Typography>
        </DialogContent>
        <DialogActions sx={homePageStyles.dialogActions}>
          <Button 
            onClick={handleCloseDialog}
            sx={homePageStyles.dialogButton}
          >
            取消
          </Button>
          <Button
            onClick={handleCreateInterview}
            variant="contained"
            disabled={!interviewTitle.trim() || isLoading}
            sx={homePageStyles.dialogButton}
          >
            {isLoading ? '创建中...' : '创建学习'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default HomePage
