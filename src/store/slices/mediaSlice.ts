import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { MediaFile } from '@/types'
import { mediaService } from '@/services/media/mediaService'

/**
 * 上传媒体文件
 */
export const uploadMediaFile = createAsyncThunk(
  'media/upload',
  async (file: File, { rejectWithValue }) => {
    try {
      const mediaFile = await mediaService.uploadFile(file)
      return mediaFile
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '上传文件失败')
    }
  }
)

/**
 * 删除媒体文件
 */
export const deleteMediaFile = createAsyncThunk(
  'media/delete',
  async (fileId: string, { rejectWithValue }) => {
    try {
      await mediaService.deleteFile(fileId)
      return fileId
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '删除文件失败')
    }
  }
)

/**
 * 获取媒体文件列表
 */
export const getMediaFiles = createAsyncThunk(
  'media/getFiles',
  async (_, { rejectWithValue }) => {
    try {
      const files = await mediaService.getFiles()
      return files
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '获取文件列表失败')
    }
  }
)

/**
 * 媒体状态接口
 */
interface MediaSliceState {
  files: MediaFile[]
  isLoading: boolean
  error: string | null
  uploadProgress: { [key: string]: number }
}

/**
 * 初始状态
 */
const initialState: MediaSliceState = {
  files: [],
  isLoading: false,
  error: null,
  uploadProgress: {},
}

/**
 * 媒体状态切片
 */
const mediaSlice = createSlice({
  name: 'media',
  initialState,
  reducers: {
    setUploadProgress: (state, action: PayloadAction<{ fileId: string; progress: number }>) => {
      state.uploadProgress[action.payload.fileId] = action.payload.progress
    },
    clearUploadProgress: (state, action: PayloadAction<string>) => {
      delete state.uploadProgress[action.payload]
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // 上传文件
      .addCase(uploadMediaFile.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(uploadMediaFile.fulfilled, (state, action) => {
        state.isLoading = false
        state.files.unshift(action.payload)
        delete state.uploadProgress[action.payload.id]
      })
      .addCase(uploadMediaFile.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      
      // 删除文件
      .addCase(deleteMediaFile.fulfilled, (state, action) => {
        state.files = state.files.filter(f => f.id !== action.payload)
      })
      
      // 获取文件列表
      .addCase(getMediaFiles.fulfilled, (state, action) => {
        state.files = action.payload
      })
  },
})

export const {
  setUploadProgress,
  clearUploadProgress,
  clearError,
} = mediaSlice.actions

export default mediaSlice.reducer
