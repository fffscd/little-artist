import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { lessons } from '../../content/lessons'
import type { Artwork } from '../../storage/storage-types'
import { CompletionScreen } from './CompletionScreen'

describe('CompletionScreen', () => {
  it('展示鼓励语并支持回到首页', async () => {
    const onHome = vi.fn()
    const artwork: Artwork = { id: 'one', lessonId: 'sun', createdAt: '2026-06-13T00:00:00.000Z', strokes: [], preview: new Blob() }
    render(<CompletionScreen artwork={artwork} lesson={lessons[0]} onHome={onHome} onAgain={vi.fn()} />)
    expect(screen.getByText('你完成了一幅新作品')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '回到首页' }))
    expect(onHome).toHaveBeenCalledOnce()
  })
})
