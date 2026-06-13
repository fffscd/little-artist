import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { lessons } from '../../content/lessons'
import { LessonScreen } from './LessonScreen'

describe('LessonScreen', () => {
  it('切换步骤时保留画布并在最后完成', async () => {
    const onComplete = vi.fn()
    render(<LessonScreen lesson={lessons[0]} initialDraft={null} soundEnabled={false} onComplete={onComplete} onExit={vi.fn()} onDraftChange={vi.fn()} />)
    expect(screen.getByText('第 1 / 4 步')).toBeInTheDocument()
    expect(screen.getByLabelText('画画区域')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '下一步' }))
    await userEvent.click(screen.getByRole('button', { name: '下一步' }))
    await userEvent.click(screen.getByRole('button', { name: '下一步' }))
    expect(screen.getByText('第 4 / 4 步')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '完成作品' }))
    expect(onComplete).toHaveBeenCalledOnce()
  })
})
