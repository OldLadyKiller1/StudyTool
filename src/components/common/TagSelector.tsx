import React, { useState, useEffect } from 'react'
import {
  Box,
  Chip,
  TextField,
  Autocomplete,
  IconButton,
  Tooltip,
  Paper,
  Typography,
  Stack,
} from '@mui/material'
import {
  Add as AddIcon,
  Close as CloseIcon,
  Label as LabelIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { addTag, updateTagFilter } from '@/store/slices/interviewSlice'

interface TagSelectorProps {
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
  placeholder?: string
  allowCreate?: boolean
  maxTags?: number
  disabled?: boolean
}

/**
 * 标签选择器组件
 */
const TagSelector: React.FC<TagSelectorProps> = ({
  selectedTags,
  onTagsChange,
  placeholder = '选择或添加标签',
  allowCreate = true,
  maxTags = 10,
  disabled = false,
}) => {
  const dispatch = useAppDispatch()
  const { tags } = useAppSelector((state) => state.interview)
  
  const [inputValue, setInputValue] = useState('')
  const [open, setOpen] = useState(false)

  // 预定义标签颜色
  const tagColors = [
    '#e3f2fd', '#f3e5f5', '#e8f5e8', '#fff3e0', '#fce4ec',
    '#f1f8e9', '#e0f2f1', '#f9fbe7', '#e8eaf6', '#f3e5f5'
  ]

  // 获取所有可用的标签选项
  const availableTags = tags.map(tag => ({
    label: tag.name,
    value: tag.name,
    color: tag.color,
    count: tag.count
  }))

  // 处理标签选择
  const handleTagsChange = (newTags: string[]) => {
    if (newTags.length <= maxTags) {
      onTagsChange(newTags)
    }
  }

  // 处理创建新标签
  const handleCreateTag = (tagName: string) => {
    if (tagName.trim() && !tags.find(tag => tag.name === tagName.trim())) {
      const newTag = {
        id: Date.now().toString(),
        name: tagName.trim(),
        color: tagColors[Math.floor(Math.random() * tagColors.length)],
        count: 1,
        createdAt: new Date().toISOString(),
      }
      
      dispatch(addTag(newTag))
      handleTagsChange([...selectedTags, tagName.trim()])
    }
  }

  // 处理输入确认
  const handleInputConfirm = () => {
    if (inputValue.trim() && allowCreate) {
      handleCreateTag(inputValue.trim())
      setInputValue('')
    }
  }

  // 处理键盘事件
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && inputValue.trim()) {
      event.preventDefault()
      handleInputConfirm()
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <Box>
      <Autocomplete
        multiple
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        options={availableTags}
        value={selectedTags.map(tag => availableTags.find(t => t.value === tag)).filter(Boolean)}
        onChange={(event, newValue) => {
          const newTags = newValue.map(item => item.value)
          handleTagsChange(newTags)
        }}
        inputValue={inputValue}
        onInputChange={(event, newInputValue) => {
          setInputValue(newInputValue)
        }}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        getOptionLabel={(option) => option.label}
        isOptionEqualToValue={(option, value) => option.value === value.value}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={selectedTags.length === 0 ? placeholder : ''}
            variant="outlined"
            size="small"
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                  <LabelIcon color="action" fontSize="small" />
                </Box>
              ),
              endAdornment: (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {params.InputProps.endAdornment}
                  {inputValue.trim() && allowCreate && (
                    <Tooltip title="添加标签">
                      <IconButton
                        size="small"
                        onClick={handleInputConfirm}
                        disabled={selectedTags.length >= maxTags}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              ),
            }}
          />
        )}
        renderTags={(value, getTagProps) =>
          value.map((option, index) => {
            const tagProps = getTagProps({ index })
            const tag = tags.find(t => t.name === option.value)
            
            return (
              <Chip
                {...tagProps}
                key={option.value}
                label={option.label}
                size="small"
                sx={{
                  backgroundColor: tag?.color || '#e0e0e0',
                  color: '#333',
                  '& .MuiChip-deleteIcon': {
                    color: '#666',
                  },
                }}
                deleteIcon={<CloseIcon />}
              />
            )
          })
        }
        renderOption={(props, option) => (
          <Box component="li" {...props}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <Chip
                label={option.label}
                size="small"
                sx={{
                  backgroundColor: option.color,
                  color: '#333',
                  mr: 1,
                }}
              />
              <Typography variant="body2" color="text.secondary">
                ({option.count} 次使用)
              </Typography>
            </Box>
          </Box>
        )}
        PaperComponent={(props) => (
          <Paper {...props} sx={{ maxHeight: 200 }}>
            {props.children}
          </Paper>
        )}
        noOptionsText={
          inputValue.trim() && allowCreate ? (
            <Box sx={{ p: 1 }}>
              <Typography variant="body2" color="text.secondary">
                按回车键创建新标签: "{inputValue.trim()}"
              </Typography>
            </Box>
          ) : (
            '没有找到标签'
          )
        }
        limitTags={3}
        disableCloseOnSelect
      />
      
      {selectedTags.length > 0 && (
        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
            已选择 {selectedTags.length}/{maxTags} 个标签:
          </Typography>
          {selectedTags.map((tag, index) => {
            const tagInfo = tags.find(t => t.name === tag)
            return (
              <Chip
                key={index}
                label={tag}
                size="small"
                sx={{
                  backgroundColor: tagInfo?.color || '#e0e0e0',
                  color: '#333',
                }}
                onDelete={() => {
                  const newTags = selectedTags.filter((_, i) => i !== index)
                  handleTagsChange(newTags)
                }}
              />
            )
          })}
        </Box>
      )}
    </Box>
  )
}

export default TagSelector
