/**
 * 图像处理工具函数 - 与final-test.js逻辑完全一致
 */

/**
 * 将File对象转换为纯base64字符串（无data URL前缀）
 * 与final-test.js的fileToBase64函数逻辑完全一致
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // 移除data:image/...;base64,前缀，只保留纯base64数据
      const base64 = result.split(',')[1]
      console.log('Base64数据预览:', base64.substring(0, 50) + '...')
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * 处理图片文件数组，转换为base64数组
 * 与final-test.js的处理逻辑完全一致
 */
export const processImagesForMultimodal = async (images: File[]): Promise<string[]> => {
  const imageData: string[] = []
  
  for (const image of images) {
    if (image.type.startsWith('image/')) {
      try {
        // 验证图片格式
        if (!isValidImageFormat(image)) {
          console.warn(`不支持的图片格式: ${image.name} (${image.type})`)
          continue
        }
        
        // 直接转换为base64，不进行压缩（与final-test.js一致）
        const base64 = await fileToBase64(image)
        
        if (base64 && base64.length > 0) {
          imageData.push(base64)
          console.log(`✅ 读取图片成功: ${image.name}, 大小: ${base64.length} 字符`)
        } else {
          console.error(`图片 ${image.name} 转换为base64失败`)
        }
      } catch (error) {
        console.error(`处理图片 ${image.name} 时出错:`, error)
      }
    } else {
      console.warn(`跳过非图片文件: ${image.name} (${image.type})`)
    }
  }
  
  console.log(`总共处理了 ${imageData.length} 张图片用于多模态分析`)
  return imageData
}

/**
 * 验证图片格式
 */
export const isValidImageFormat = (file: File): boolean => {
  const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
  return supportedTypes.includes(file.type.toLowerCase())
}

/**
 * 创建图片预览URL
 */
export const createImagePreviewUrl = (file: File): string => {
  return URL.createObjectURL(file)
}

/**
 * 清理图片预览URL
 */
export const revokeImagePreviewUrl = (url: string): void => {
  URL.revokeObjectURL(url)
}

/**
 * 格式化文件大小
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
