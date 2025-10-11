import { configureStore } from '@reduxjs/toolkit'
import appSlice from './slices/appSlice'
import interviewSlice from './slices/interviewSlice'
import configSlice from './slices/configSlice'
import mediaSlice from './slices/mediaSlice'

/**
 * 配置Redux store
 */
export const store = configureStore({
  reducer: {
    app: appSlice,
    interview: interviewSlice,
    config: configSlice,
    media: mediaSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
