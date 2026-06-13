import { getLesson } from '../content/lessons'
import type { Artwork } from '../storage/storage-types'

type ArtworkPreviewProps = { artwork: Artwork; className?: string }

export function ArtworkPreview({ artwork, className }: ArtworkPreviewProps) {
  const lesson = getLesson(artwork.lessonId)
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label={`${lesson?.title ?? '绘画'}作品`}>
      <rect width="100" height="100" rx="8" fill="#FFFCF5" />
      {artwork.strokes.map((stroke) => {
        if (!stroke.points.length) return null
        const points = stroke.points.map((point) => `${point.x * 100},${point.y * 100}`).join(' ')
        return <polyline key={stroke.id} points={points} fill="none" stroke={stroke.tool === 'eraser' ? '#FFFCF5' : stroke.color} strokeWidth={stroke.width / 4} strokeLinecap="round" strokeLinejoin="round" />
      })}
    </svg>
  )
}
