import { useState } from 'react'
import { ArtworkPreview } from '../../components/ArtworkPreview'
import { getLesson } from '../../content/lessons'
import type { Artwork } from '../../storage/storage-types'

type GalleryScreenProps = { artworks: Artwork[]; onBack: () => void }

export function GalleryScreen({ artworks, onBack }: GalleryScreenProps) {
  const [selected, setSelected] = useState<Artwork | null>(null)

  return (
    <main className="galleryScreen standardScreen">
      <header className="standardHeader"><button className="roundButton" onClick={onBack} aria-label="返回首页">‹</button><div><span className="eyebrow">我的小画展</span><h1>我的作品</h1></div></header>
      {artworks.length === 0 ? (
        <section className="emptyGallery"><span aria-hidden="true">◇</span><h2>作品集还是空的</h2><p>完成第一幅画后，作品会住在这里</p><button className="primaryButton" onClick={onBack}>去画一幅</button></section>
      ) : (
        <div className="artworkGrid">
          {artworks.map((artwork) => {
            const lesson = getLesson(artwork.lessonId)
            return <button className="artworkCard" key={artwork.id} onClick={() => setSelected(artwork)}><ArtworkPreview artwork={artwork} /><strong>{lesson?.title}</strong><small>{new Date(artwork.createdAt).toLocaleDateString('zh-CN')}</small></button>
          })}
        </div>
      )}
      {selected && <div className="artworkDialog" role="dialog" aria-label="查看作品"><button className="dialogClose" onClick={() => setSelected(null)} aria-label="关闭作品">×</button><ArtworkPreview artwork={selected} /><strong>{getLesson(selected.lessonId)?.title}</strong></div>}
    </main>
  )
}
