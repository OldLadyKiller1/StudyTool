import React, { useCallback, useState } from 'react'
import {
  Box,
  Typography,
  Paper,
  Alert,
  IconButton,
  Card,
  CardMedia,
  CardContent,
  Grid,
} from '@mui/material'
import {
  CloudUpload as CloudUploadIcon,
  Image as ImageIcon,
  AudioFile as AudioFileIcon,
  Close as CloseIcon,
} from '@mui/icons-material'
import { useDropzone } from 'react-dropzone'
import { createImagePreviewUrl, revokeImagePreviewUrl, formatFileSize } from '@/utils/imageUtils'

interface FileUploadProps {
  accept?: string[]
  maxFiles?: number
  maxSize?: number
  onUpload?: (files: File[]) => void
  disabled?: boolean
}

/**
 * 文件上传组件
 */
const FileUpload: React.FC<FileUploadProps> = ({
  accept = ['image/*', 'audio/*'],
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024, // 50MB
  onUpload,
  disabled = false,
}) => {
  const [error, setError] = useState<string | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [previewUrls, setPreviewUrls] = useState<{ [key: string]: string }>({})

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return

      setError(null)
      
      // 添加新文件到已选择文件列表
      const newFiles = [...selectedFiles, ...acceptedFiles]
      setSelectedFiles(newFiles)

      // 为图片文件创建预览URL - 使用新的工具函数
      acceptedFiles.forEach(file => {
        if (file.type.startsWith('image/')) {
          const url = createImagePreviewUrl(file)
          setPreviewUrls(prev => ({ ...prev, [file.name]: url }))
        }
      })

      if (onUpload) {
        onUpload(acceptedFiles)
      }
    },
    [selectedFiles, onUpload]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept.reduce((acc, type) => {
      acc[type] = []
      return acc
    }, {} as Record<string, string[]>),
    maxFiles,
    maxSize,
    disabled,
  })

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <ImageIcon />
    } else if (file.type.startsWith('audio/')) {
      return <AudioFileIcon />
    }
    return <CloudUploadIcon />
  }

  // 使用导入的formatFileSize工具函数

  const handleRemoveFile = (fileToRemove: File) => {
    // 从已选择文件列表中移除
    const updatedFiles = selectedFiles.filter(file => file !== fileToRemove)
    setSelectedFiles(updatedFiles)

    // 清理预览URL - 使用新的工具函数
    if (fileToRemove.type.startsWith('image/') && previewUrls[fileToRemove.name]) {
      revokeImagePreviewUrl(previewUrls[fileToRemove.name])
      setPreviewUrls(prev => {
        const newUrls = { ...prev }
        delete newUrls[fileToRemove.name]
        return newUrls
      })
    }
  }

  // 清理预览URL当组件卸载时 - 使用新的工具函数
  React.useEffect(() => {
    return () => {
      Object.values(previewUrls).forEach(url => revokeImagePreviewUrl(url))
    }
  }, [previewUrls])

  return (
    <Box>
      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          border: '2px dashed',
          borderColor: isDragActive ? 'primary.main' : 'grey.300',
          backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
          opacity: disabled ? 0.6 : 1,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: 'primary.main',
            backgroundColor: 'action.hover',
          },
        }}
      >
        <input {...getInputProps()} />
        <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          {isDragActive ? '释放文件以上传' : '拖拽文件到此处或点击选择'}
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          支持图片和音频文件
        </Typography>
        <Typography variant="caption" color="text.secondary">
          最大文件大小: {formatFileSize(maxSize)}，最多 {maxFiles} 个文件
        </Typography>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {/* 已选择文件预览区域 */}
      {selectedFiles.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            已选择的文件 ({selectedFiles.length})
          </Typography>
          <Grid container spacing={2}>
            {selectedFiles.map((file, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card 
                  sx={{ 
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
                  }}
                >
                  {file.type.startsWith('image/') && previewUrls[file.name] ? (
                    <CardMedia
                      component="img"
                      height="140"
                      image={previewUrls[file.name]}
                      alt={file.name}
                      sx={{ 
                        objectFit: 'cover',
                        transition: 'transform 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.05)',
                        },
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 140,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'grey.100',
                        '&:hover': {
                          backgroundColor: 'grey.200',
                        },
                      }}
                    >
                      {getFileIcon(file)}
                    </Box>
                  )}
                  <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Typography variant="body2" noWrap title={file.name} sx={{ fontWeight: 500 }}>
                      {file.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                      {formatFileSize(file.size)}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={() => handleRemoveFile(file)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        color: 'white',
                        width: 24,
                        height: 24,
                        '&:hover': {
                          backgroundColor: 'rgba(255, 59, 48, 0.8)',
                          transform: 'scale(1.1)',
                        },
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

    </Box>
  )
}

export default FileUpload
