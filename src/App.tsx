import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAppDispatch, useAppSelector } from '@/hooks/redux'
import { initializeApp } from '@/store/slices/appSlice'
import { syncFromApp } from '@/store/slices/interviewSlice'
import MainLayout from '@/components/layout/MainLayout'
import HomePage from '@/pages/HomePage'
import ConfigPage from '@/pages/ConfigPage'
import HistoryPage from '@/pages/HistoryPage'
import SettingsPage from '@/pages/SettingsPage'

/**
 * 应用主组件
 */
const App: React.FC = () => {
  const dispatch = useAppDispatch()
  const { isInitialized, error, interviews, currentInterview } = useAppSelector((state) => state.app)

  useEffect(() => {
    // 初始化应用
    dispatch(initializeApp())
  }, [dispatch])

  // 当应用初始化完成后，同步数据到 interviewSlice
  useEffect(() => {
    if (isInitialized && interviews.length > 0) {
      dispatch(syncFromApp({ interviews, currentInterview }))
    }
  }, [isInitialized, interviews, currentInterview, dispatch])

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        flexDirection="column"
      >
        <h2>应用初始化失败</h2>
        <p>{error}</p>
      </Box>
    )
  }

  if (!isInitialized) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <h2>正在初始化应用...</h2>
      </Box>
    )
  }

  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/config" element={<ConfigPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </MainLayout>
    </Router>
  )
}

export default App
