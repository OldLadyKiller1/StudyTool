import React, { useState } from 'react'
import {
  AppBar,
  Box,
  CssBaseline,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  useTheme,
  useMediaQuery,
  Avatar,
  Chip,
  Divider,
  Paper,
  LinearProgress,
  Badge,
} from '@mui/material'
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Work as WorkIcon,
  Star as StarIcon,
} from '@mui/icons-material'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/hooks/redux'

const drawerWidth = 280
const collapsedDrawerWidth = 60

interface MainLayoutProps {
  children: React.ReactNode
}

/**
 * 主布局组件
 */
const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  
  // 获取学习数据用于统计
  const { interviews } = useAppSelector((state) => state.interview)

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed)
  }

  const menuItems = [
    { 
      text: '首页', 
      icon: <HomeIcon />, 
      path: '/home',
      badge: interviews?.filter(i => i.status === 'in-progress').length || 0
    },
    { 
      text: '历史记录', 
      icon: <HistoryIcon />, 
      path: '/history',
      badge: interviews?.length || 0
    },
    { 
      text: '设置', 
      icon: <SettingsIcon />, 
      path: '/settings'
    },
  ]

  // 计算统计数据
  const totalInterviews = interviews?.length || 0
  const completedInterviews = interviews?.filter(i => i.status === 'completed').length || 0
  const inProgressInterviews = interviews?.filter(i => i.status === 'in-progress').length || 0
  const completionRate = totalInterviews > 0 ? Math.round((completedInterviews / totalInterviews) * 100) : 0

  const drawer = (
    <Box
      sx={{
        height: '100%',
        background: sidebarCollapsed 
          ? 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)'
          : `linear-gradient(180deg, 
              #ffffff 0%, 
              #f8fafc 20%, 
              #e2e8f0 40%, 
              #cbd5e0 60%, 
              #a0aec0 80%, 
              #718096 100%
            )`,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: sidebarCollapsed 
            ? 'url("data:image/svg+xml,%3Csvg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z"/%3E%3C/g%3E%3C/svg%3E")'
            : 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23667eea" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3Cg fill="%23764ba2" fill-opacity="0.05"%3E%3Ccircle cx="10" cy="10" r="1.5"/%3E%3Ccircle cx="50" cy="50" r="1.5"/%3E%3C/g%3E%3C/svg%3E")',
          opacity: 0.6,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: sidebarCollapsed 
            ? 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, transparent 50%, rgba(255,255,255,0.05) 100%)'
            : 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 50%, rgba(255,255,255,0.05) 100%)',
        },
      }}
    >
      {/* 头部区域 */}
      <Box sx={{ p: sidebarCollapsed ? 2 : 3, pb: 2, position: 'relative', zIndex: 1 }}>
        {!sidebarCollapsed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                transition: 'all 0.3s ease',
              }}
            >
              <WorkIcon sx={{ fontSize: 28, color: 'white' }} />
            </Avatar>
            <Box sx={{ flex: 1, pr: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a202c' }}>
                智能学习助手
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI 驱动的学习体验
              </Typography>
            </Box>
          </Box>
        )}
        
        {/* 折叠按钮 */}
        <IconButton
          onClick={handleSidebarToggle}
          sx={{
            position: 'absolute',
            top: sidebarCollapsed ? 16 : 20,
            right: sidebarCollapsed ? 14 : 20,
            width: sidebarCollapsed ? 32 : 36,
            height: sidebarCollapsed ? 32 : 36,
            background: sidebarCollapsed 
              ? 'rgba(255,255,255,0.2)' 
              : 'rgba(102, 126, 234, 0.1)',
            color: sidebarCollapsed ? 'white' : '#667eea',
            '&:hover': {
              background: sidebarCollapsed 
                ? 'rgba(255,255,255,0.3)' 
                : 'rgba(102, 126, 234, 0.2)',
            },
            transition: 'all 0.3s ease',
            zIndex: 2,
          }}
        >
          <MenuIcon sx={{ 
            fontSize: sidebarCollapsed ? 18 : 20,
            transform: sidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', 
            transition: 'transform 0.3s ease' 
          }} />
        </IconButton>

        {/* 统计卡片 */}
        {!sidebarCollapsed && (
          <Paper
            elevation={2}
            sx={{
              p: 2,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              mb: 2,
              position: 'relative',
              zIndex: 1,
            }}
          >
          <Typography variant="subtitle2" sx={{ opacity: 0.9, mb: 1 }}>
            今日统计
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {totalInterviews}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                总学习
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {completedInterviews}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                已完成
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {inProgressInterviews}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                进行中
              </Typography>
            </Box>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                完成率
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {completionRate}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={completionRate}
              sx={{
                height: 6,
                borderRadius: 3,
                background: 'rgba(255,255,255,0.2)',
                '& .MuiLinearProgress-bar': {
                  background: 'rgba(255,255,255,0.9)',
                },
              }}
            />
          </Box>
          </Paper>
        )}
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* 导航菜单 */}
      <Box sx={{ flex: 1, px: sidebarCollapsed ? 1 : 2, py: 2, position: 'relative', zIndex: 1 }}>
        {!sidebarCollapsed && (
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2, px: 2 }}>
            导航菜单
        </Typography>
        )}
        <List sx={{ px: 0 }}>
        {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => {
                navigate(item.path)
                if (isMobile) {
                  setMobileOpen(false)
                }
                }}
                sx={{
                  borderRadius: 2,
                  py: sidebarCollapsed ? 1 : 1.5,
                  px: sidebarCollapsed ? 1 : 2,
                  justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  '&.Mui-selected': {
                    background: sidebarCollapsed 
                      ? 'rgba(255,255,255,0.2)' 
                      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    boxShadow: sidebarCollapsed 
                      ? '0 2px 8px rgba(0,0,0,0.1)' 
                      : '0 4px 12px rgba(102, 126, 234, 0.3)',
                    '&:hover': {
                      background: sidebarCollapsed 
                        ? 'rgba(255,255,255,0.3)' 
                        : 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'white',
                    },
                  },
                  '&:hover': {
                    background: sidebarCollapsed 
                      ? 'rgba(255,255,255,0.1)' 
                      : 'rgba(102, 126, 234, 0.08)',
                    transform: sidebarCollapsed ? 'scale(1.05)' : 'translateX(4px)',
                    transition: 'all 0.2s ease-in-out',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: location.pathname === item.path ? 'white' : 'inherit',
                    minWidth: sidebarCollapsed ? 'auto' : 40,
                    justifyContent: 'center',
                  }}
                >
                  {item.badge && !sidebarCollapsed ? (
                    <Badge badgeContent={item.badge} color="error" max={99}>
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )}
                </ListItemIcon>
                {!sidebarCollapsed && (
                  <ListItemText 
                    primary={item.text} 
                    primaryTypographyProps={{
                      fontWeight: location.pathname === item.path ? 600 : 500,
                      fontSize: '0.95rem',
                    }}
                  />
                )}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* 底部区域 */}
      {!sidebarCollapsed && (
        <Box sx={{ p: 2, position: 'relative', zIndex: 1 }}>
          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
              border: '1px solid rgba(0,0,0,0.05)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)',
                }}
              >
                <StarIcon sx={{ fontSize: 18 }} />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  AI 助手在线
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  随时为您提供帮助
                </Typography>
              </Box>
              <Chip
                label="在线"
                size="small"
                color="success"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            </Box>
          </Paper>
        </Box>
      )}
    </Box>
  )

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px)` },
          ml: { md: `${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px` },
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="打开抽屉"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: 'rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <WorkIcon sx={{ fontSize: 20 }} />
            </Avatar>
            <Box>
              <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
                智能学习助手
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8, display: { xs: 'none', sm: 'block' } }}>
                AI 驱动的学习体验
          </Typography>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>
      <Box
        component="nav"
        sx={{ 
          width: { md: sidebarCollapsed ? collapsedDrawerWidth : drawerWidth }, 
          flexShrink: { md: 0 },
          transition: 'width 0.3s ease',
        }}
        aria-label="导航菜单"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: sidebarCollapsed ? collapsedDrawerWidth : drawerWidth,
              transition: 'width 0.3s ease',
              overflow: 'hidden',
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${sidebarCollapsed ? collapsedDrawerWidth : drawerWidth}px)` },
          minHeight: '100vh',
          transition: 'width 0.3s ease',
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  )
}

export default MainLayout
