import React, { useState, useEffect, useRef } from 'react'
import {
  Box,
  Button,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
  Alert,
  LinearProgress,
} from '@mui/material'
import {
  Mic as MicIcon,
  MicOff as MicOffIcon,
  Stop as StopIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { audioService } from '@/services/audio/audioService'
import { addAudioTranscription } from '@/store/slices/interviewSlice'
import { SpeechRecognitionResult } from '@/types'

interface AudioRecorderProps {
  interviewId?: string
  onTranscription?: (transcription: string) => void
  disabled?: boolean
}

/**
 * 音频录制组件
 */
const AudioRecorder: React.FC<AudioRecorderProps> = ({
  interviewId,
  onTranscription,
  disabled = false,
}) => {
  const dispatch = useAppDispatch()
  const { currentInterview } = useAppSelector((state) => state.interview)
  const { config } = useAppSelector((state) => state.config)
  
  const [isRecording, setIsRecording] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [currentTranscript, setCurrentTranscript] = useState('')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [permissionGranted, setPermissionGranted] = useState(false)
  
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    // 检查语音识别支持
    if (!audioService.isSupported()) {
      setError('浏览器不支持语音识别功能')
      return
    }

    // 检查麦克风权限
    checkMicrophonePermission()
  }, [])

  const checkMicrophonePermission = async () => {
    const hasPermission = await audioService.checkMicrophonePermission()
    setPermissionGranted(hasPermission)
  }

  const handleStartRecording = async () => {
    if (!permissionGranted) {
      const granted = await audioService.requestMicrophonePermission()
      if (!granted) {
        setError('需要麦克风权限才能进行语音识别')
        return
      }
      setPermissionGranted(true)
    }

    setError(null)
    setCurrentTranscript('')
    setFinalTranscript('')

    audioService.startListening({
      language: config.audioSettings.language,
      continuous: config.audioSettings.continuous,
      interimResults: config.audioSettings.interimResults,
      onResult: handleSpeechResult,
      onError: handleSpeechError,
      onEnd: handleSpeechEnd,
    })

    setIsRecording(true)
    setIsListening(true)
  }

  const handleStopRecording = () => {
    audioService.stopListening()
    setIsRecording(false)
    setIsListening(false)
  }

  const handleSpeechResult = (result: SpeechRecognitionResult) => {
    if (result.isFinal) {
      setFinalTranscript(prev => prev + result.transcript)
      setCurrentTranscript('')
      
      // 保存转录结果
      if (interviewId && result.transcript.trim()) {
        const transcription = audioService.createTranscription(
          result.transcript,
          result.confidence,
          'candidate'
        )
        
        dispatch(addAudioTranscription({
          interviewId,
          transcription,
        }))
      }
      
      if (onTranscription) {
        onTranscription(result.transcript)
      }
    } else {
      setCurrentTranscript(result.transcript)
    }
  }

  const handleSpeechError = (error: string) => {
    setError(error)
    setIsRecording(false)
    setIsListening(false)
  }

  const handleSpeechEnd = () => {
    setIsListening(false)
  }

  const getStatusColor = () => {
    if (error) return 'error'
    if (isRecording) return 'success'
    if (isListening) return 'warning'
    return 'default'
  }

  const getStatusText = () => {
    if (error) return '错误'
    if (isRecording) return '正在录制'
    if (isListening) return '正在识别'
    return '准备就绪'
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            语音识别
          </Typography>
          <Chip
            label={getStatusText()}
            color={getStatusColor()}
            size="small"
          />
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
          <Button
            variant="contained"
            startIcon={isRecording ? <StopIcon /> : <MicIcon />}
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            disabled={disabled || !audioService.isSupported() || !permissionGranted}
            color={isRecording ? 'error' : 'primary'}
          >
            {isRecording ? '停止录制' : '开始录制'}
          </Button>
        </Box>

        {isListening && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              正在识别语音...
            </Typography>
            <LinearProgress />
          </Box>
        )}

        {finalTranscript && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              已识别内容:
            </Typography>
            <Typography variant="body2" sx={{ 
              p: 2, 
              backgroundColor: 'grey.100', 
              borderRadius: 1,
              whiteSpace: 'pre-wrap'
            }}>
              {finalTranscript}
            </Typography>
          </Box>
        )}

        {currentTranscript && (
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              实时识别:
            </Typography>
            <Typography variant="body2" sx={{ 
              p: 2, 
              backgroundColor: 'primary.50', 
              borderRadius: 1,
              fontStyle: 'italic',
              color: 'primary.main'
            }}>
              {currentTranscript}
            </Typography>
          </Box>
        )}

        {!audioService.isSupported() && (
          <Alert severity="warning">
            您的浏览器不支持语音识别功能，请使用Chrome、Edge或Safari浏览器
          </Alert>
        )}

        {!permissionGranted && audioService.isSupported() && (
          <Alert severity="info">
            需要麦克风权限才能进行语音识别，请点击"开始录制"按钮授权
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

export default AudioRecorder
