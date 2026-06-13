import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { lessons } from '../../content/lessons'
import { HomeScreen } from './HomeScreen'

describe('HomeScreen', () => {
  it('显示十二节开放课程并打开所选课程', async () => {
    const onOpenLesson = vi.fn()
    render(<HomeScreen completedLessonIds={['sun']} showOnboarding={false} onDismissOnboarding={vi.fn()} onOpenLesson={onOpenLesson} onOpenGallery={vi.fn()} onOpenParent={vi.fn()} />)
    const lessonButtons = lessons.map((lesson) => screen.getByRole('button', { name: `开始${lesson.title}` }))
    expect(lessonButtons).toHaveLength(12)
    expect(lessonButtons.every((button) => !button.hasAttribute('disabled'))).toBe(true)
    expect(screen.getByText('已完成')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '开始小太阳' }))
    expect(onOpenLesson).toHaveBeenCalledWith('sun')
  })

  it('首次展示三步说明并允许关闭', async () => {
    const onDismissOnboarding = vi.fn()
    render(<HomeScreen completedLessonIds={[]} showOnboarding onDismissOnboarding={onDismissOnboarding} onOpenLesson={vi.fn()} onOpenGallery={vi.fn()} onOpenParent={vi.fn()} />)
    expect(screen.getByText('选一幅画')).toBeInTheDocument()
    expect(screen.getByText('跟着步骤画')).toBeInTheDocument()
    expect(screen.getByText('保存作品')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '我会啦' }))
    expect(onDismissOnboarding).toHaveBeenCalledOnce()
  })
})
