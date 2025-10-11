import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { AppState, Notification } from '@/types'
import { storageService } from '@/services/storage/storageService'

/**
 * 初始化应用
 */
export const initializeApp = createAsyncThunk(
  'app/initialize',
  async (_, { rejectWithValue }) => {
    try {
      // 初始化存储服务
      await storageService.initialize()
      
      // 加载应用配置
      const config = await storageService.getConfig()
      
      // 加载学习记录
      const interviews = await storageService.getInterviews()
      
      return {
        config,
        interviews,
      }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '初始化失败')
    }
  }
)

/**
 * 应用状态接口
 */
interface AppSliceState {
  isInitialized: boolean
  isLoading: boolean
  error: string | null
  currentInterview: AppState['currentInterview']
  interviews: AppState['interviews']
  config: AppState['config']
  permissions: AppState['permissions']
  isRecording: boolean
  isProcessing: boolean
  notifications: Notification[]
}

/**
 * 初始状态
 */
const initialState: AppSliceState = {
  isInitialized: false,
  isLoading: false,
  error: null,
  currentInterview: null,
  interviews: [],
  config: {
    theme: 'light',
    language: 'zh-CN',
    audioSettings: {
      enabled: true,
      language: 'zh-CN',
      continuous: true,
      interimResults: true,
    },
    llmSettings: {
      model: 'llava:7b',
      temperature: 0.7,
      maxTokens: 1000,
      enabled: true,
    },
    storageSettings: {
      autoSave: true,
      backupInterval: 24,
      maxRecords: 100,
    },
    permissions: {
      audio: false,
      camera: false,
      fileSystem: true,
      network: false,
    },
  },
  permissions: [],
  isRecording: false,
  isProcessing: false,
  notifications: [],
}

/**
 * 应用状态切片
 */
const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setCurrentInterview: (state, action: PayloadAction<AppState['currentInterview']>) => {
      state.currentInterview = action.payload
    },
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload
    },
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        read: false,
      }
      state.notifications.unshift(notification)
    },
    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload)
      if (notification) {
        notification.read = true
      }
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    updateConfig: (state, action: PayloadAction<Partial<AppState['config']>>) => {
      state.config = { ...state.config, ...action.payload }
    },
    updatePermissions: (state, action: PayloadAction<AppState['permissions']>) => {
      state.permissions = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeApp.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(initializeApp.fulfilled, (state, action) => {
        state.isLoading = false
        state.isInitialized = true
        state.config = action.payload.config
        state.interviews = action.payload.interviews
        // 如果有学习记录，设置最新的为当前学习
        if (action.payload.interviews.length > 0) {
          state.currentInterview = action.payload.interviews[0]
        }
      })
      .addCase(initializeApp.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
  },
})

export const {
  setCurrentInterview,
  setRecording,
  setProcessing,
  setError,
  addNotification,
  markNotificationAsRead,
  removeNotification,
  updateConfig,
  updatePermissions,
} = appSlice.actions

export default appSlice.reducer
