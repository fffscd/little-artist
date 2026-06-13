import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ParentScreen } from './ParentScreen'

afterEach(cleanup)

describe('ParentScreen', () => {
  it('使用手机和平板都适用的主屏幕安装说明', () => {
    render(<ParentScreen soundEnabled artworks={[]} onSoundChange={vi.fn()} onDeleteArtwork={vi.fn()} onClearAll={vi.fn()} onBack={vi.fn()} />)
    expect(screen.getByRole('heading', { name: '添加到主屏幕' })).toBeInTheDocument()
    expect(screen.getByText('用 Safari 或 Chrome 打开网站')).toBeInTheDocument()
  })

  it('短按不会清除全部数据', () => {
    const onClearAll = vi.fn()
    render(<ParentScreen soundEnabled artworks={[]} onSoundChange={vi.fn()} onDeleteArtwork={vi.fn()} onClearAll={onClearAll} onBack={vi.fn()} />)
    const button = screen.getByRole('button', { name: '长按清除全部数据' })
    fireEvent.pointerDown(button)
    fireEvent.pointerUp(button)
    expect(onClearAll).not.toHaveBeenCalled()
  })
})
