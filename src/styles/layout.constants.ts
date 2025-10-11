/**
 * 布局常量定义
 * 用于精确计算所有面板的高度
 */

// Material-UI 默认高度
export const LAYOUT_CONSTANTS = {
  // AppBar 和 Toolbar 高度
  APP_BAR_HEIGHT: 64, // Material-UI 默认 AppBar 高度
  TOOLBAR_HEIGHT: 64, // Material-UI 默认 Toolbar 高度
  
  // 侧边栏宽度
  DRAWER_WIDTH: 280,
  COLLAPSED_DRAWER_WIDTH: 60,
  
  // 页面内边距
  PAGE_PADDING: 24, // 12px * 2 (左右各12px)
  CONTAINER_PADDING: 32, // 16px * 2 (左右各16px)
  
  // 卡片内边距
  CARD_PADDING: 24, // 12px * 2 (上下各12px)
  CARD_HEADER_HEIGHT: 80, // 卡片头部高度
  CARD_FOOTER_HEIGHT: 60, // 卡片底部高度
  
  // 输入区域高度
  INPUT_AREA_HEIGHT: 80, // 输入框 + 按钮区域
  ATTACHMENTS_HEIGHT: 40, // 附件显示区域
  
  // 间距
  GRID_SPACING: 32, // Grid 间距 (16px * 2)
  SECTION_SPACING: 24, // 区域间距 (12px * 2)
  
  // 头部区域高度
  HEADER_HEIGHT: 120, // 页面头部高度
} as const

/**
 * 计算可用内容高度
 */
export const calculateContentHeight = () => {
  const viewportHeight = window.innerHeight
  const availableHeight = viewportHeight - LAYOUT_CONSTANTS.APP_BAR_HEIGHT
  return availableHeight
}

/**
 * 计算全屏模式下的内容高度
 */
export const calculateFullscreenContentHeight = () => {
  const viewportHeight = window.innerHeight
  const availableHeight = viewportHeight - LAYOUT_CONSTANTS.APP_BAR_HEIGHT
  return availableHeight
}

/**
 * 计算消息区域高度
 */
export const calculateMessagesHeight = (isFullscreen: boolean) => {
  const viewportHeight = window.innerHeight
  const appBarHeight = LAYOUT_CONSTANTS.APP_BAR_HEIGHT
  const cardPadding = LAYOUT_CONSTANTS.CARD_PADDING * 2 // 上下内边距
  const cardHeaderHeight = LAYOUT_CONSTANTS.CARD_HEADER_HEIGHT
  const inputAreaHeight = LAYOUT_CONSTANTS.INPUT_AREA_HEIGHT
  const attachmentsHeight = LAYOUT_CONSTANTS.ATTACHMENTS_HEIGHT
  
  if (isFullscreen) {
    // 全屏模式：视口高度 - AppBar - 卡片内边距 - 卡片头部 - 输入区域
    return viewportHeight - appBarHeight - cardPadding - cardHeaderHeight - inputAreaHeight
  } else {
    // 普通模式：固定高度
    return 400
  }
}

/**
 * 计算学习信息卡片高度
 */
export const calculateInterviewInfoHeight = () => {
  const viewportHeight = window.innerHeight
  const appBarHeight = LAYOUT_CONSTANTS.APP_BAR_HEIGHT
  const headerHeight = LAYOUT_CONSTANTS.HEADER_HEIGHT
  const gridSpacing = LAYOUT_CONSTANTS.GRID_SPACING
  const cardPadding = LAYOUT_CONSTANTS.CARD_PADDING * 2
  
  // 可用高度 - 头部 - 网格间距 - 卡片内边距
  const availableHeight = viewportHeight - appBarHeight - headerHeight - gridSpacing - cardPadding
  
  // 学习信息卡片占可用高度的 30%
  return Math.max(200, availableHeight * 0.3)
}

/**
 * 计算 AI 助手卡片高度
 */
export const calculateAIAssistantHeight = (isFullscreen: boolean) => {
  const viewportHeight = window.innerHeight
  const appBarHeight = LAYOUT_CONSTANTS.APP_BAR_HEIGHT
  
  if (isFullscreen) {
    // 全屏模式：占据除 AppBar 外的所有空间
    return viewportHeight - appBarHeight
  } else {
    // 普通模式：占据剩余空间
    const headerHeight = LAYOUT_CONSTANTS.HEADER_HEIGHT
    const interviewInfoHeight = calculateInterviewInfoHeight()
    const gridSpacing = LAYOUT_CONSTANTS.GRID_SPACING * 2 // 上下间距
    const cardPadding = LAYOUT_CONSTANTS.CARD_PADDING * 2
    
    const availableHeight = viewportHeight - appBarHeight - headerHeight - interviewInfoHeight - gridSpacing - cardPadding
    return Math.max(300, availableHeight)
  }
}
