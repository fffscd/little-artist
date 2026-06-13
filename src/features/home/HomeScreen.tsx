import { useRef } from 'react'
import { LessonArt } from '../../components/LessonArt'
import { lessons } from '../../content/lessons'

type HomeScreenProps = {
  completedLessonIds: string[]
  showOnboarding: boolean
  onDismissOnboarding: () => void
  onOpenLesson: (lessonId: string) => void
  onOpenGallery: () => void
  onOpenParent: () => void
}

export function HomeScreen({ completedLessonIds, showOnboarding, onDismissOnboarding, onOpenLesson, onOpenGallery, onOpenParent }: HomeScreenProps) {
  const parentTimer = useRef<number | undefined>(undefined)

  const startParentHold = () => {
    parentTimer.current = window.setTimeout(onOpenParent, 3000)
  }

  const cancelParentHold = () => window.clearTimeout(parentTimer.current)

  return (
    <main className="homeScreen">
      <header className="homeHeader">
        <div>
          <span className="eyebrow">今天也来画一画</span>
          <h1>小小画家</h1>
        </div>
        <button className="galleryButton" onClick={onOpenGallery} aria-label="我的作品">
          <span aria-hidden="true">▣</span> 我的作品
        </button>
      </header>

      {showOnboarding && (
        <section className="onboarding" aria-label="第一次使用说明">
          <div><b>1</b><span aria-hidden="true">☀</span><strong>选一幅画</strong></div>
          <div><b>2</b><span aria-hidden="true">✎</span><strong>跟着步骤画</strong></div>
          <div><b>3</b><span aria-hidden="true">★</span><strong>保存作品</strong></div>
          <button className="primaryButton" onClick={onDismissOnboarding}>我会啦</button>
        </section>
      )}

      <section className="todayCard">
        <div>
          <span className="eyebrow">今日推荐</span>
          <h2>先从圆圆的小太阳开始</h2>
          <p>四个小步骤，就能完成第一幅画。</p>
          <button className="primaryButton" onClick={() => onOpenLesson('sun')}>开始画画</button>
        </div>
        <LessonArt lesson={lessons[0]} className="todayArt" />
      </section>

      <section aria-labelledby="lesson-heading">
        <div className="sectionHeading">
          <div><span className="eyebrow">12 节入门课</span><h2 id="lesson-heading">想画什么？</h2></div>
          <p>所有课程都可以直接开始</p>
        </div>
        <div className="lessonGrid">
          {lessons.map((lesson) => {
            const completed = completedLessonIds.includes(lesson.id)
            return (
              <article className="lessonCard" key={lesson.id} style={{ '--lesson-accent': lesson.accent } as React.CSSProperties}>
                <button onClick={() => onOpenLesson(lesson.id)} aria-label={`开始${lesson.title}`}>
                  <span className="lessonNumber">{lesson.order}</span>
                  {completed && <span className="completeBadge">已完成</span>}
                  <LessonArt lesson={lesson} className="lessonArt" />
                  <strong>{lesson.title}</strong>
                  <small>{lesson.steps.length} 个步骤</small>
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <footer className="homeFooter">
        <span>作品只保存在这台设备里</span>
        <button
          className="parentEntry"
          aria-label="长按进入家长区"
          onPointerDown={startParentHold}
          onPointerUp={cancelParentHold}
          onPointerLeave={cancelParentHold}
          onPointerCancel={cancelParentHold}
        >家长</button>
      </footer>
    </main>
  )
}
