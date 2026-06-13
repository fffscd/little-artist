import { ArtworkPreview } from '../../components/ArtworkPreview'
import type { Lesson } from '../../content/lesson-types'
import type { Artwork } from '../../storage/storage-types'

type CompletionScreenProps = {
  artwork: Artwork
  lesson: Lesson
  onHome: () => void
  onAgain: () => void
}

export function CompletionScreen({ artwork, lesson, onHome, onAgain }: CompletionScreenProps) {
  return (
    <main className="completionScreen">
      <div className="confetti" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <span className="eyebrow">作品完成</span>
      <h1>你完成了一幅新作品</h1>
      <p>{lesson.title}已经住进你的作品集啦。</p>
      <div className="completionFrame"><ArtworkPreview artwork={artwork} className="completionArtwork" /></div>
      <div className="completionActions">
        <button onClick={onHome}>回到首页</button>
        <button className="primaryButton" onClick={onAgain}>再画一次</button>
      </div>
    </main>
  )
}
