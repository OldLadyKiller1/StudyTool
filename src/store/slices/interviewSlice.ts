import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { InterviewRecord, AudioTranscription, LLMResponse, Tag, TagFilter } from '@/types'
import { storageService } from '@/services/storage/storageService'

/**
 * 创建新学习记录
 */
export const createInterview = createAsyncThunk(
  'interview/create',
  async (interviewData: Omit<InterviewRecord, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      const interview: InterviewRecord = {
        ...interviewData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(interview)
      return interview
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '创建学习记录失败')
    }
  }
)

/**
 * 更新学习记录
 */
export const updateInterview = createAsyncThunk(
  'interview/update',
  async (interview: InterviewRecord, { rejectWithValue }) => {
    try {
      const updatedInterview = {
        ...interview,
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(updatedInterview)
      return updatedInterview
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '更新学习记录失败')
    }
  }
)

/**
 * 删除学习记录
 */
export const deleteInterview = createAsyncThunk(
  'interview/delete',
  async (interviewId: string, { rejectWithValue }) => {
    try {
      await storageService.deleteInterview(interviewId)
      return interviewId
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '删除学习记录失败')
    }
  }
)

/**
 * 添加音频转录
 */
export const addAudioTranscription = createAsyncThunk(
  'interview/addAudioTranscription',
  async ({ interviewId, transcription }: { interviewId: string; transcription: Omit<AudioTranscription, 'id'> }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as any
      const interview = state.interview.interviews.find((i: InterviewRecord) => i.id === interviewId)
      
      if (!interview) {
        throw new Error('学习记录不存在')
      }
      
      const newTranscription: AudioTranscription = {
        ...transcription,
        id: Date.now().toString(),
      }
      
      const updatedInterview = {
        ...interview,
        audioTranscriptions: [...interview.audioTranscriptions, newTranscription],
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(updatedInterview)
      return { interviewId, transcription: newTranscription }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '添加音频转录失败')
    }
  }
)

/**
 * 添加LLM响应
 */
export const addLLMResponse = createAsyncThunk(
  'interview/addLLMResponse',
  async ({ interviewId, response }: { interviewId: string; response: Omit<LLMResponse, 'id'> }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as any
      const interview = state.interview.interviews.find((i: InterviewRecord) => i.id === interviewId)
      
      if (!interview) {
        throw new Error('学习记录不存在')
      }
      
      const newResponse: LLMResponse = {
        ...response,
        id: Date.now().toString(),
      }
      
      const updatedInterview = {
        ...interview,
        llmResponses: [...interview.llmResponses, newResponse],
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(updatedInterview)
      return { interviewId, response: newResponse }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '添加LLM响应失败')
    }
  }
)

/**
 * 更新学习记录标签
 */
export const updateInterviewTags = createAsyncThunk(
  'interview/updateTags',
  async ({ interviewId, tags }: { interviewId: string; tags: string[] }, { getState, rejectWithValue }) => {
    try {
      const state = getState() as any
      const interview = state.interview.interviews.find((i: InterviewRecord) => i.id === interviewId)
      
      if (!interview) {
        throw new Error('学习记录不存在')
      }
      
      const updatedInterview = {
        ...interview,
        tags,
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(updatedInterview)
      return { interviewId, tags }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '更新标签失败')
    }
  }
)

/**
 * 清空学习记录的LLM响应
 */
export const clearInterviewLLMResponses = createAsyncThunk(
  'interview/clearLLMResponses',
  async (interviewId: string, { getState, rejectWithValue }) => {
    try {
      const state = getState() as any
      const interview = state.interview.interviews.find((i: InterviewRecord) => i.id === interviewId)
      
      if (!interview) {
        throw new Error('学习记录不存在')
      }
      
      const updatedInterview = {
        ...interview,
        llmResponses: [],
        updatedAt: new Date().toISOString(),
      }
      
      await storageService.saveInterview(updatedInterview)
      return { interviewId }
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '清空LLM响应失败')
    }
  }
)

/**
 * 清空所有学习记录的LLM响应
 */
export const clearAllLLMResponses = createAsyncThunk(
  'interview/clearAllLLMResponses',
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as any
      const interviews = state.interview.interviews || []
      
      const updatedInterviews = interviews.map((interview: InterviewRecord) => ({
        ...interview,
        llmResponses: [],
        updatedAt: new Date().toISOString(),
      }))
      
      // 批量保存更新后的学习记录
      for (const interview of updatedInterviews) {
        await storageService.saveInterview(interview)
      }
      
      return updatedInterviews
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : '清空所有LLM响应失败')
    }
  }
)

/**
 * 学习状态接口
 */
interface InterviewSliceState {
  interviews: InterviewRecord[]
  currentInterview: InterviewRecord | null
  isLoading: boolean
  error: string | null
  tags: Tag[]
  tagFilter: TagFilter
}

/**
 * 初始状态
 */
const initialState: InterviewSliceState = {
  interviews: [],
  currentInterview: null,
  isLoading: false,
  error: null,
  tags: [],
  tagFilter: {
    selectedTags: [],
    searchText: '',
    status: 'all'
  }
}

/**
 * 学习状态切片
 */
const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setCurrentInterview: (state, action: PayloadAction<InterviewRecord | null>) => {
      state.currentInterview = action.payload
    },
    setInterviews: (state, action: PayloadAction<InterviewRecord[]>) => {
      state.interviews = action.payload
      // 如果当前没有选中的学习，选择最新的一个
      if (!state.currentInterview && action.payload.length > 0) {
        state.currentInterview = action.payload[0]
      }
    },
    clearError: (state) => {
      state.error = null
    },
    // 同步从 appSlice 来的数据
    syncFromApp: (state, action: PayloadAction<{ interviews: InterviewRecord[]; currentInterview: InterviewRecord | null }>) => {
      state.interviews = action.payload.interviews
      state.currentInterview = action.payload.currentInterview
    },
    // 标签相关操作
    setTags: (state, action: PayloadAction<Tag[]>) => {
      state.tags = action.payload
    },
    addTag: (state, action: PayloadAction<Tag>) => {
      const existingTag = state.tags.find(tag => tag.name === action.payload.name)
      if (!existingTag) {
        state.tags.push(action.payload)
      }
    },
    updateTagFilter: (state, action: PayloadAction<Partial<TagFilter>>) => {
      state.tagFilter = { ...state.tagFilter, ...action.payload }
    },
    clearTagFilter: (state) => {
      state.tagFilter = {
        selectedTags: [],
        searchText: '',
        status: 'all'
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // 创建学习记录
      .addCase(createInterview.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createInterview.fulfilled, (state, action) => {
        state.isLoading = false
        state.interviews.unshift(action.payload)
        state.currentInterview = action.payload
      })
      .addCase(createInterview.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload as string
      })
      
      // 更新学习记录
      .addCase(updateInterview.fulfilled, (state, action) => {
        const index = state.interviews.findIndex(i => i.id === action.payload.id)
        if (index !== -1) {
          state.interviews[index] = action.payload
        }
        if (state.currentInterview?.id === action.payload.id) {
          state.currentInterview = action.payload
        }
      })
      
      // 删除学习记录
      .addCase(deleteInterview.fulfilled, (state, action) => {
        state.interviews = state.interviews.filter(i => i.id !== action.payload)
        if (state.currentInterview?.id === action.payload) {
          state.currentInterview = null
        }
      })
      
      // 添加音频转录
      .addCase(addAudioTranscription.fulfilled, (state, action) => {
        const { interviewId, transcription } = action.payload
        const interview = state.interviews.find(i => i.id === interviewId)
        if (interview) {
          interview.audioTranscriptions.push(transcription)
        }
        if (state.currentInterview?.id === interviewId) {
          state.currentInterview.audioTranscriptions.push(transcription)
        }
      })
      
      // 添加LLM响应
      .addCase(addLLMResponse.fulfilled, (state, action) => {
        const { interviewId, response } = action.payload
        const interview = state.interviews.find(i => i.id === interviewId)
        if (interview) {
          interview.llmResponses.push(response)
        }
        if (state.currentInterview?.id === interviewId) {
          state.currentInterview.llmResponses.push(response)
        }
      })
      
      // 更新标签
      .addCase(updateInterviewTags.fulfilled, (state, action) => {
        const { interviewId, tags } = action.payload
        const interview = state.interviews.find(i => i.id === interviewId)
        if (interview) {
          interview.tags = tags
        }
        if (state.currentInterview?.id === interviewId) {
          state.currentInterview.tags = tags
        }
      })
      
      // 清空单个学习记录的LLM响应
      .addCase(clearInterviewLLMResponses.fulfilled, (state, action) => {
        const { interviewId } = action.payload
        const interview = state.interviews.find(i => i.id === interviewId)
        if (interview) {
          interview.llmResponses = []
        }
        if (state.currentInterview?.id === interviewId) {
          state.currentInterview.llmResponses = []
        }
      })
      
      // 清空所有学习记录的LLM响应
      .addCase(clearAllLLMResponses.fulfilled, (state, action) => {
        state.interviews = action.payload
        if (state.currentInterview) {
          const updatedCurrent = action.payload.find((i: InterviewRecord) => i.id === state.currentInterview!.id)
          if (updatedCurrent) {
            state.currentInterview = updatedCurrent
          }
        }
      })
  },
})

export const {
  setCurrentInterview,
  setInterviews,
  clearError,
  syncFromApp,
  setTags,
  addTag,
  updateTagFilter,
  clearTagFilter,
} = interviewSlice.actions

export default interviewSlice.reducer
