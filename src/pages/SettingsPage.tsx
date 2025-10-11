import React, { useState } from 'react'
import {
  Box,
  Typography,
  Grid,
  Button,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Chip,
  Container,
  Paper,
  Avatar,
  Fade,
  Slide,
} from '@mui/material'
import {
  Download as DownloadIcon,
  Upload as UploadIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  Storage as StorageIcon,
  Security as SecurityIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { storageService } from '@/services/storage/storageService'
import { clearAllLLMResponses } from '@/store/slices/interviewSlice'

/**
 * 设置页面组件
 */
const SettingsPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { config } = useAppSelector((state) => state.config)
  
  const [exportDialog, setExportDialog] = useState(false)
  const [importDialog, setImportDialog] = useState(false)
  const [clearDataDialog, setClearDataDialog] = useState(false)
  const [clearServerHistoryDialog, setClearServerHistoryDialog] = useState(false)
  const [stats, setStats] = useState<{
    interviewCount: number
    mediaFileCount: number
    totalSize: number
    lastModified: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  React.useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const statsData = await storageService.getStats()
      setStats(statsData)
    } catch (error) {
      console.error('加载统计信息失败:', error)
    }
  }

  const handleExportData = async () => {
    try {
      const data = await storageService.exportData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `interview-assistant-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setSuccess('数据导出成功')
      setError(null)
      setExportDialog(false)
    } catch (error) {
      setError('数据导出失败')
      setSuccess(null)
    }
  }

  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const data = JSON.parse(text)
      await storageService.importData(data)
      
      setSuccess('数据导入成功')
      setError(null)
      setImportDialog(false)
      loadStats()
    } catch (error) {
      setError('数据导入失败，请检查文件格式')
      setSuccess(null)
    }
  }

  const handleClearData = async () => {
    try {
      await storageService.clearAllData()
      setSuccess('数据清除成功')
      setError(null)
      setClearDataDialog(false)
      loadStats()
    } catch (error) {
      setError('数据清除失败')
      setSuccess(null)
    }
  }

  const handleClearServerHistory = async () => {
    try {
      console.log('🗑️ 开始清空所有学习记录的服务器历史对话内容...')
      await dispatch(clearAllLLMResponses()).unwrap()
      console.log('✅ 所有服务器历史对话内容已清空')
      
      setSuccess('所有服务器历史对话内容已清空')
      setError(null)
      setClearServerHistoryDialog(false)
      loadStats()
    } catch (error) {
      console.error('❌ 清空所有服务器历史失败:', error)
      setError('清空服务器历史失败: ' + (error instanceof Error ? error.message : '未知错误'))
      setSuccess(null)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getAppVersion = () => {
    return '1.0.0'
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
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
      }}
    >
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
        {/* 头部区域 */}
        <Fade in timeout={800}>
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography
              variant="h2"
              sx={{
                color: 'white',
                fontWeight: 700,
                mb: 2,
                textShadow: '0 2px 4px rgba(0,0,0,0.3)',
              }}
            >
              应用设置
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: 'rgba(255,255,255,0.9)',
                maxWidth: 600,
                mx: 'auto',
                mb: 4,
              }}
            >
              管理应用设置、数据和权限配置
            </Typography>
          </Box>
        </Fade>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        <Slide direction="up" in timeout={1000}>
          <Grid container spacing={4}>
            {/* 数据管理 */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <Box sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        mr: 2,
                        background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
                      }}
                    >
                      <StorageIcon />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      数据管理
                    </Typography>
                  </Box>
                  
                  <List>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="导出数据"
                        secondary="将所有数据导出为JSON文件"
                      />
                      <ListItemSecondaryAction>
                        <Button
                          variant="outlined"
                          startIcon={<DownloadIcon />}
                          onClick={() => setExportDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          导出
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <Divider />
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="导入数据"
                        secondary="从JSON文件导入数据"
                      />
                      <ListItemSecondaryAction>
                        <Button
                          variant="outlined"
                          startIcon={<UploadIcon />}
                          onClick={() => setImportDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          导入
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <Divider />
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="清除所有数据"
                        secondary="删除所有学习记录和配置"
                      />
                      <ListItemSecondaryAction>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => setClearDataDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          清除
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="清空服务器历史对话"
                        secondary="清空所有学习记录中的LLM响应内容"
                      />
                      <ListItemSecondaryAction>
                        <Button
                          variant="outlined"
                          color="warning"
                          startIcon={<StorageIcon />}
                          onClick={() => setClearServerHistoryDialog(true)}
                          sx={{ borderRadius: 2 }}
                        >
                          清空
                        </Button>
                      </ListItemSecondaryAction>
                    </ListItem>
                  </List>
                </Box>
              </Paper>
            </Grid>

            {/* 存储统计 */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <Box sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        mr: 2,
                        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
                      }}
                    >
                      <InfoIcon />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      存储统计
                    </Typography>
                  </Box>
                  
                  {stats ? (
                    <List>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="学习记录数量"
                          secondary={stats.interviewCount}
                        />
                      </ListItem>
                      
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="媒体文件数量"
                          secondary={stats.mediaFileCount}
                        />
                      </ListItem>
                      
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="总存储大小"
                          secondary={formatFileSize(stats.totalSize)}
                        />
                      </ListItem>
                      
                      <ListItem sx={{ px: 0 }}>
                        <ListItemText
                          primary="最后修改时间"
                          secondary={new Date(stats.lastModified).toLocaleString()}
                        />
                      </ListItem>
                    </List>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      加载中...
                    </Typography>
                  )}
                </Box>
              </Paper>
            </Grid>

            {/* 应用信息 */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <Box sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        mr: 2,
                        background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                      }}
                    >
                      <InfoIcon />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      应用信息
                    </Typography>
                  </Box>
                  
                  <List>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="应用版本"
                        secondary={getAppVersion()}
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="构建时间"
                        secondary={new Date().toLocaleDateString()}
                      />
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="技术栈"
                        secondary="React + TypeScript + Electron"
                      />
                    </ListItem>
                  </List>
                </Box>
              </Paper>
            </Grid>

            {/* 权限状态 */}
            <Grid item xs={12} md={6}>
              <Paper
                elevation={8}
                sx={{
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  transition: 'all 0.3s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <Box sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Avatar
                      sx={{
                        width: 40,
                        height: 40,
                        mr: 2,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      }}
                    >
                      <SecurityIcon />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      权限状态
                    </Typography>
                  </Box>
                  
                  <List>
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="音频权限"
                        secondary={config.permissions.audio ? '已授权' : '未授权'}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={config.permissions.audio ? '已授权' : '未授权'}
                          color={config.permissions.audio ? 'success' : 'default'}
                          size="small"
                          sx={{ borderRadius: 2 }}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="摄像头权限"
                        secondary={config.permissions.camera ? '已授权' : '未授权'}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={config.permissions.camera ? '已授权' : '未授权'}
                          color={config.permissions.camera ? 'success' : 'default'}
                          size="small"
                          sx={{ borderRadius: 2 }}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="文件系统权限"
                        secondary={config.permissions.fileSystem ? '已授权' : '未授权'}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={config.permissions.fileSystem ? '已授权' : '未授权'}
                          color={config.permissions.fileSystem ? 'success' : 'default'}
                          size="small"
                          sx={{ borderRadius: 2 }}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    
                    <ListItem sx={{ px: 0 }}>
                      <ListItemText
                        primary="网络权限"
                        secondary={config.permissions.network ? '已授权' : '未授权'}
                      />
                      <ListItemSecondaryAction>
                        <Chip
                          label={config.permissions.network ? '已授权' : '未授权'}
                          color={config.permissions.network ? 'success' : 'default'}
                          size="small"
                          sx={{ borderRadius: 2 }}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  </List>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Slide>

        {/* 导出数据对话框 */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)}>
        <DialogTitle>导出数据</DialogTitle>
        <DialogContent>
          <Typography>
            这将导出所有学习记录、配置和媒体文件信息到一个JSON文件中。
            导出的文件可以用于备份或迁移数据。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialog(false)}>取消</Button>
          <Button variant="contained" onClick={handleExportData}>
            导出
          </Button>
        </DialogActions>
      </Dialog>

      {/* 导入数据对话框 */}
      <Dialog open={importDialog} onClose={() => setImportDialog(false)}>
        <DialogTitle>导入数据</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            选择要导入的JSON文件。这将覆盖现有数据。
          </Typography>
          <input
            type="file"
            accept=".json"
            onChange={handleImportData}
            style={{ marginTop: 16 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImportDialog(false)}>取消</Button>
        </DialogActions>
      </Dialog>

      {/* 清除数据对话框 */}
      <Dialog open={clearDataDialog} onClose={() => setClearDataDialog(false)}>
        <DialogTitle>清除所有数据</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            此操作将删除所有学习记录、配置和媒体文件信息，且不可撤销。
          </Alert>
          <Typography>
            确定要清除所有数据吗？
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDataDialog(false)}>取消</Button>
          <Button color="error" variant="contained" onClick={handleClearData}>
            清除
          </Button>
        </DialogActions>
      </Dialog>

      {/* 清空服务器历史对话框 */}
      <Dialog open={clearServerHistoryDialog} onClose={() => setClearServerHistoryDialog(false)}>
        <DialogTitle>清空服务器历史对话</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            此操作将清空所有学习记录中的LLM响应内容，但保留学习记录的基本信息。
          </Alert>
          <Typography>
            确定要清空所有服务器历史对话内容吗？
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearServerHistoryDialog(false)}>取消</Button>
          <Button color="warning" variant="contained" onClick={handleClearServerHistory}>
            清空
          </Button>
        </DialogActions>
      </Dialog>
      </Container>
    </Box>
  )
}

export default SettingsPage
