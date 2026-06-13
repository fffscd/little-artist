import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Artwork } from '../../storage/storage-types'
import { GalleryScreen } from './GalleryScreen'

describe('GalleryScreen', () => {
  it('没有作品时显示清晰提示', () => {
    render(<GalleryScreen artworks={[]} onBack={vi.fn()} />)
    expect(screen.getByText('完成第一幅画后，作品会住在这里')).toBeInTheDocument()
  })

  it('为作品提供可访问名称', () => {
    const artwork: Artwork = { id: 'one', lessonId: 'sun', createdAt: '2026-06-13T00:00:00.000Z', strokes: [], preview: new Blob() }
    render(<GalleryScreen artworks={[artwork]} onBack={vi.fn()} />)
    expect(screen.getByRole('img', { name: '小太阳作品' })).toBeInTheDocument()
  })
})
