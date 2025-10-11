import React, { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Switch,
  FormControlLabel,
  Slider,
  TextField,
  Button,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
} from '@mui/material'
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { updateConfig, saveConfig } from '@/store/slices/configSlice'
import { llmService } from '@/services/llm/llmService'
import { AppConfig } from '@/types'

/**
 * 配置页面组件
 */
const ConfigPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const { config, isLoading, isDirty } = useAppSelector((state) => state.config)
  
  const [localConfig, setLocalConfig] = useState<AppConfig>(config)
  const [llmStatus, setLlmStatus] = useState<{
    isConnected: boolean
    models: any[]
    currentModel: string
  }>({
    isConnected: false,
    models: [],
    currentModel: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  React.useEffect(() => {
    setLocalConfig(config)
  }, [config])

  React.useEffect(() => {
    checkLLMStatus()
  }, [])

  const checkLLMStatus = async () => {
    try {
      const isConnected = await llmService.checkConnection()
      const models = await llmService.getModels()
      const status = llmService.getStatus()
      
      setLlmStatus({
        isConnected,
        models,
        currentModel: status.currentModel,
      })
    } catch (error) {
      console.error('检查LLM状态失败:', error)
    }
  }

  const handleConfigChange = (path: string, value: any) => {
    const newConfig = { ...localConfig }
    const keys = path.split('.')
    let current = newConfig as any
    
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]]
    }
    
    current[keys[keys.length - 1]] = value
    setLocalConfig(newConfig)
  }

  const handleSaveConfig = async () => {
    try {
      await dispatch(saveConfig(localConfig)).unwrap()
      setSuccess('配置保存成功')
      setError(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : '保存配置失败')
      setSuccess(null)
    }
  }

  const handleResetConfig = () => {
    setLocalConfig(config)
    setError(null)
    setSuccess(null)
  }

  const handleTestLLM = async () => {
    try {
      const response = await llmService.generateResponse('Hello, this is a test message.')
      setSuccess('LLM连接测试成功')
      setError(null)
    } catch (error) {
      setError('LLM连接测试失败')
      setSuccess(null)
    }
  }

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          应用配置
        </Typography>
        <Typography variant="body1" color="text.secondary">
          配置应用的各种设置和参数
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* 基本设置 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                基本设置
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  主题
                </Typography>
                <TextField
                  select
                  fullWidth
                  value={localConfig.theme}
                  onChange={(e) => handleConfigChange('theme', e.target.value)}
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value="light">浅色主题</option>
                  <option value="dark">深色主题</option>
                  <option value="auto">自动</option>
                </TextField>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  语言
                </Typography>
                <TextField
                  select
                  fullWidth
                  value={localConfig.language}
                  onChange={(e) => handleConfigChange('language', e.target.value)}
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value="zh-CN">中文（简体）</option>
                  <option value="en-US">English</option>
                </TextField>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 音频设置 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                音频设置
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.audioSettings.enabled}
                    onChange={(e) => handleConfigChange('audioSettings.enabled', e.target.checked)}
                  />
                }
                label="启用语音识别"
              />
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  识别语言
                </Typography>
                <TextField
                  select
                  fullWidth
                  value={localConfig.audioSettings.language}
                  onChange={(e) => handleConfigChange('audioSettings.language', e.target.value)}
                  SelectProps={{
                    native: true,
                  }}
                >
                  <option value="zh-CN">中文（简体）</option>
                  <option value="zh-TW">中文（繁体）</option>
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                  <option value="ja-JP">日本語</option>
                  <option value="ko-KR">한국어</option>
                </TextField>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.audioSettings.continuous}
                    onChange={(e) => handleConfigChange('audioSettings.continuous', e.target.checked)}
                  />
                }
                label="连续识别"
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.audioSettings.interimResults}
                    onChange={(e) => handleConfigChange('audioSettings.interimResults', e.target.checked)}
                  />
                }
                label="显示中间结果"
              />
            </CardContent>
          </Card>
        </Grid>

        {/* LLM设置 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">
                  LLM设置
                </Typography>
                <Box>
                  <Chip
                    icon={llmStatus.isConnected ? <CheckCircleIcon /> : <ErrorIcon />}
                    label={llmStatus.isConnected ? '已连接' : '未连接'}
                    color={llmStatus.isConnected ? 'success' : 'error'}
                    size="small"
                  />
                  <Button
                    size="small"
                    startIcon={<RefreshIcon />}
                    onClick={checkLLMStatus}
                    sx={{ ml: 1 }}
                  >
                    刷新
                  </Button>
                </Box>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.llmSettings.enabled}
                    onChange={(e) => handleConfigChange('llmSettings.enabled', e.target.checked)}
                  />
                }
                label="启用LLM功能"
              />

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  模型
                </Typography>
                <TextField
                  select
                  fullWidth
                  value={localConfig.llmSettings.model}
                  onChange={(e) => handleConfigChange('llmSettings.model', e.target.value)}
                  SelectProps={{
                    native: true,
                  }}
                >
                  {llmStatus.models.map((model) => (
                    <option key={model.name} value={model.name}>
                      {model.name}
                    </option>
                  ))}
                </TextField>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  温度: {localConfig.llmSettings.temperature}
                </Typography>
                <Slider
                  value={localConfig.llmSettings.temperature}
                  onChange={(_, value) => handleConfigChange('llmSettings.temperature', value)}
                  min={0}
                  max={2}
                  step={0.1}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 1, label: '1' },
                    { value: 2, label: '2' },
                  ]}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  最大令牌数
                </Typography>
                <TextField
                  type="number"
                  fullWidth
                  value={localConfig.llmSettings.maxTokens}
                  onChange={(e) => handleConfigChange('llmSettings.maxTokens', parseInt(e.target.value))}
                  inputProps={{ min: 100, max: 4000 }}
                />
              </Box>

              <Button
                variant="outlined"
                onClick={handleTestLLM}
                disabled={!llmStatus.isConnected}
              >
                测试连接
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* 存储设置 */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                存储设置
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={localConfig.storageSettings.autoSave}
                    onChange={(e) => handleConfigChange('storageSettings.autoSave', e.target.checked)}
                  />
                }
                label="自动保存"
              />

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  备份间隔（小时）
                </Typography>
                <TextField
                  type="number"
                  fullWidth
                  value={localConfig.storageSettings.backupInterval}
                  onChange={(e) => handleConfigChange('storageSettings.backupInterval', parseInt(e.target.value))}
                  inputProps={{ min: 1, max: 168 }}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  最大记录数
                </Typography>
                <TextField
                  type="number"
                  fullWidth
                  value={localConfig.storageSettings.maxRecords}
                  onChange={(e) => handleConfigChange('storageSettings.maxRecords', parseInt(e.target.value))}
                  inputProps={{ min: 10, max: 1000 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 权限设置 */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                权限设置
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={localConfig.permissions.audio}
                        onChange={(e) => handleConfigChange('permissions.audio', e.target.checked)}
                      />
                    }
                    label="音频权限"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={localConfig.permissions.camera}
                        onChange={(e) => handleConfigChange('permissions.camera', e.target.checked)}
                      />
                    }
                    label="摄像头权限"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={localConfig.permissions.fileSystem}
                        onChange={(e) => handleConfigChange('permissions.fileSystem', e.target.checked)}
                      />
                    }
                    label="文件系统权限"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={localConfig.permissions.network}
                        onChange={(e) => handleConfigChange('permissions.network', e.target.checked)}
                      />
                    }
                    label="网络权限"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* 操作按钮 */}
      <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          onClick={handleResetConfig}
          disabled={!isDirty}
        >
          重置
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSaveConfig}
          disabled={!isDirty || isLoading}
        >
          保存配置
        </Button>
      </Box>
    </Box>
  )
}

export default ConfigPage
