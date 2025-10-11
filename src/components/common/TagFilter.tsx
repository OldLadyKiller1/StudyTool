import React, { useState, useEffect } from 'react'
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Stack,
  Typography,
  Paper,
  IconButton,
  Tooltip,
} from '@mui/material'
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  Label as LabelIcon,
} from '@mui/icons-material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { updateTagFilter, clearTagFilter } from '@/store/slices/interviewSlice'
import { TagFilter as TagFilterType } from '@/types'

interface TagFilterProps {
  onFilterChange?: (filter: TagFilterType) => void
  showStatusFilter?: boolean
  showSearchFilter?: boolean
  showTagFilter?: boolean
}

/**
 * 标签筛选组件
 */
const TagFilter: React.FC<TagFilterProps> = ({
  onFilterChange,
  showStatusFilter = true,
  showSearchFilter = true,
  showTagFilter = true,
}) => {
  const dispatch = useAppDispatch()
  const { tagFilter, tags } = useAppSelector((state) => state.interview)
  
  const [localFilter, setLocalFilter] = useState<TagFilterType>(tagFilter)

  // 同步本地状态和全局状态
  useEffect(() => {
    setLocalFilter(tagFilter)
  }, [tagFilter])

  // 处理筛选条件变化
  const handleFilterChange = (newFilter: Partial<TagFilterType>) => {
    const updatedFilter = { ...localFilter, ...newFilter }
    setLocalFilter(updatedFilter)
    dispatch(updateTagFilter(updatedFilter))
    onFilterChange?.(updatedFilter)
  }

  // 处理搜索文本变化
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFilterChange({ searchText: event.target.value })
  }

  // 处理状态筛选变化
  const handleStatusChange = (event: any) => {
    handleFilterChange({ status: event.target.value })
  }

  // 处理标签筛选变化
  const handleTagToggle = (tagName: string) => {
    const newSelectedTags = localFilter.selectedTags.includes(tagName)
      ? localFilter.selectedTags.filter(tag => tag !== tagName)
      : [...localFilter.selectedTags, tagName]
    
    handleFilterChange({ selectedTags: newSelectedTags })
  }

  // 清除所有筛选条件
  const handleClearFilter = () => {
    const clearedFilter = {
      selectedTags: [],
      searchText: '',
      status: 'all' as const
    }
    setLocalFilter(clearedFilter)
    dispatch(clearTagFilter())
    onFilterChange?.(clearedFilter)
  }

  // 获取筛选统计
  const getFilterStats = () => {
    const activeFilters = [
      localFilter.searchText && '搜索',
      localFilter.selectedTags.length > 0 && '标签',
      localFilter.status !== 'all' && '状态'
    ].filter(Boolean)
    
    return activeFilters.length
  }

  return (
    <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <FilterIcon color="primary" sx={{ mr: 1 }} />
        <Typography variant="h6">筛选条件</Typography>
        {getFilterStats() > 0 && (
          <Chip
            label={`${getFilterStats()} 个筛选条件`}
            size="small"
            color="primary"
            sx={{ ml: 2 }}
          />
        )}
        <Box sx={{ flexGrow: 1 }} />
        <Tooltip title="清除所有筛选">
          <IconButton onClick={handleClearFilter} size="small">
            <ClearIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Stack spacing={2}>
        {/* 搜索框 */}
        {showSearchFilter && (
          <TextField
            fullWidth
            placeholder="搜索学习记录..."
            value={localFilter.searchText}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
            }}
            size="small"
          />
        )}

        {/* 状态筛选 */}
        {showStatusFilter && (
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>状态</InputLabel>
            <Select
              value={localFilter.status}
              onChange={handleStatusChange}
              label="状态"
            >
              <MenuItem value="all">全部</MenuItem>
              <MenuItem value="pending">待开始</MenuItem>
              <MenuItem value="in-progress">进行中</MenuItem>
              <MenuItem value="completed">已完成</MenuItem>
              <MenuItem value="cancelled">已取消</MenuItem>
            </Select>
          </FormControl>
        )}

        {/* 标签筛选 */}
        {showTagFilter && tags.length > 0 && (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <LabelIcon color="action" sx={{ mr: 1 }} />
              <Typography variant="body2" color="text.secondary">
                按标签筛选:
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {tags.map((tag) => (
                <Chip
                  key={tag.id}
                  label={`${tag.name} (${tag.count})`}
                  clickable
                  variant={localFilter.selectedTags.includes(tag.name) ? 'filled' : 'outlined'}
                  color={localFilter.selectedTags.includes(tag.name) ? 'primary' : 'default'}
                  onClick={() => handleTagToggle(tag.name)}
                  sx={{
                    backgroundColor: localFilter.selectedTags.includes(tag.name) 
                      ? undefined 
                      : tag.color,
                    color: localFilter.selectedTags.includes(tag.name) 
                      ? undefined 
                      : '#333',
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {/* 已选择的标签 */}
        {localFilter.selectedTags.length > 0 && (
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              已选择标签:
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {localFilter.selectedTags.map((tagName) => {
                const tag = tags.find(t => t.name === tagName)
                return (
                  <Chip
                    key={tagName}
                    label={tagName}
                    size="small"
                    onDelete={() => handleTagToggle(tagName)}
                    sx={{
                      backgroundColor: tag?.color || '#e0e0e0',
                      color: '#333',
                    }}
                  />
                )
              })}
            </Box>
          </Box>
        )}
      </Stack>
    </Paper>
  )
}

export default TagFilter
