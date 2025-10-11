import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import TagSelector from '../TagSelector'
import interviewReducer from '../../../store/slices/interviewSlice'

// 创建测试用的store
const createTestStore = () => {
  return configureStore({
    reducer: {
      interview: interviewReducer,
    },
    preloadedState: {
      interview: {
        interviews: [],
        currentInterview: null,
        isLoading: false,
        error: null,
        tags: [
          {
            id: '1',
            name: '编程',
            color: '#e3f2fd',
            count: 5,
            createdAt: '2024-01-01T00:00:00.000Z',
          },
          {
            id: '2',
            name: '语言',
            color: '#f3e5f5',
            count: 3,
            createdAt: '2024-01-01T00:00:00.000Z',
          },
        ],
        tagFilter: {
          selectedTags: [],
          searchText: '',
          status: 'all',
        },
      },
    },
  })
}

// 测试用的包装组件
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = createTestStore()
  return <Provider store={store}>{children}</Provider>
}

describe('TagSelector', () => {
  const defaultProps = {
    selectedTags: [],
    onTagsChange: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('渲染标签选择器', () => {
    render(
      <TestWrapper>
        <TagSelector {...defaultProps} />
      </TestWrapper>
    )

    expect(screen.getByPlaceholderText(/选择或添加标签/)).toBeInTheDocument()
  })

  it('显示可用标签', () => {
    render(
      <TestWrapper>
        <TagSelector {...defaultProps} />
      </TestWrapper>
    )

    // 点击输入框打开下拉菜单
    const input = screen.getByPlaceholderText(/选择或添加标签/)
    fireEvent.click(input)

    // 检查是否显示可用标签
    expect(screen.getByText('编程')).toBeInTheDocument()
    expect(screen.getByText('语言')).toBeInTheDocument()
  })

  it('允许创建新标签', () => {
    const onTagsChange = jest.fn()
    render(
      <TestWrapper>
        <TagSelector {...defaultProps} onTagsChange={onTagsChange} />
      </TestWrapper>
    )

    const input = screen.getByPlaceholderText(/选择或添加标签/)
    fireEvent.change(input, { target: { value: '新标签' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onTagsChange).toHaveBeenCalledWith(['新标签'])
  })

  it('限制最大标签数量', () => {
    const onTagsChange = jest.fn()
    render(
      <TestWrapper>
        <TagSelector 
          {...defaultProps} 
          onTagsChange={onTagsChange}
          maxTags={2}
          selectedTags={['标签1', '标签2']}
        />
      </TestWrapper>
    )

    const input = screen.getByPlaceholderText(/选择或添加标签/)
    fireEvent.change(input, { target: { value: '标签3' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    // 应该不会添加新标签，因为已达到最大数量
    expect(onTagsChange).not.toHaveBeenCalled()
  })
})
