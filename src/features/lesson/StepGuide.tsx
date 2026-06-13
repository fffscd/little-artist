import { LessonArt } from '../../components/LessonArt'
import type { Lesson } from '../../content/lesson-types'

type StepGuideProps = { lesson: Lesson; stepIndex: number }

export function StepGuide({ lesson, stepIndex }: StepGuideProps) {
  const step = lesson.steps[stepIndex]
  return (
    <section className="stepGuide">
      <div className="stepProgress">
        <span>第 {stepIndex + 1} / {lesson.steps.length} 步</span>
        <div>{lesson.steps.map((item, index) => <i className={index <= stepIndex ? 'active' : ''} key={item.id} />)}</div>
      </div>
      <LessonArt lesson={lesson} stepIndex={stepIndex} className="guideArt" />
      <h2>{step.instruction}</h2>
      <p>橙色线条是这一小步</p>
    </section>
  )
}
