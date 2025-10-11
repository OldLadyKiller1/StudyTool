import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { AppConfig } from '@/types'
import { storageService } from '@/services/storage/storageService'

/**
 * 保存配置
 */
export const saveConfig = createAsyncThunk(
  'config/save',
  async (config: AppConfig, { rejectWithValue }) => {
    try {
      await storageService.saveConfig(config)
      return config
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '保存配置失败')
    }
  }
)

/**
 * 加载配置
 */
export const loadConfig = createAsyncThunk(
  'config/load',
  async (_, { rejectWithValue }) => {
    try {
      const config = await storageService.getConfig()
      return config
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '加载配置失败')
    }
  }
)

/**
 * 配置状态接口
 */
interface ConfigSliceState {
  config: AppConfig
  isLoading: boolean
  error: string | null
  isDirty: boolean
}

/**
 * 初始状态
 */
const initialState: ConfigSliceState = {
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
  isLoading: false,
  error: null,
  isDirty: false,
}

/**
 * 配置状态切片
 */
const configSlice = createSlice({
  name: 'config',
  initialState,
  reducers: {
    updateConfig: (state, action: PayloadAction<Partial<AppConfig>>) => {
      state.config = { ...state.config, ...action.payload }
      state.isDirty = true
    },
    updateTheme: (state, action: PayloadAction<AppConfig['theme']>) => {
      state.config.theme = action.payload
      state.isDirty = true
    },
    updateLanguage: (state, action: PayloadAction<AppConfig['language']>) => {
      state.config.language = action.payload
      state.isDirty = true
    },
    updateAudioSettings: (state, action: PayloadAction<Partial<AppConfig['audioSettings']>>) => {
      state.config.audioSettings = { ...state.config.audioSettings, ...action.payload }
      state.isDirty = true
    },
    updateLLMSettings: (state, action: PayloadAction<Partial<AppConfig['llmSettings']>>) => {
      state.config.llmSettings = { ...state.config.llmSettings, ...action.payload }
      state.isDirty = true
    },
    updateStorageSettings: (state, action: PayloadAction<Partial<AppConfig['storageSettings']>>) => {
      state.config.storageSettings = { ...state.config.storageSettings, ...action.payload }
      state.isDirty = true
    },
    updatePermissions: (state, action: PayloadAction<Partial<AppConfig['permissions']>>) => {
      state.config.permissions = { ...state.config.permissions, ...action.payload }
      state.isDirty = true
    },
    resetConfig: (state) => {
      state.config = initialState.config
      state.isDirty = false
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveConfig.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(saveConfig.fulfilled, (state, action) => {
        state.isLoading = false
        state.config = action.payload
        state.isDirty = false
      })
      .addCase(saveConfig.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      .addCase(loadConfig.fulfilled, (state, action) => {
        state.config = action.payload
        state.isDirty = false
      })
      .addCase(loadConfig.rejected, (state, action) => {
        state.error = action.payload as string
      })
  },
})

export const {
  updateConfig,
  updateTheme,
  updateLanguage,
  updateAudioSettings,
  updateLLMSettings,
  updateStorageSettings,
  updatePermissions,
  resetConfig,
  clearError,
} = configSlice.actions

export default configSlice.reducer
