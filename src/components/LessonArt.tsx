import type { Lesson } from '../content/lesson-types'

type LessonArtProps = {
  lesson: Lesson
  stepIndex?: number
  className?: string
}

export function LessonArt({ lesson, stepIndex = lesson.steps.length - 1, className }: LessonArtProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label={`${lesson.title}示范图`}>
      {lesson.steps.slice(0, stepIndex + 1).flatMap((step, index) =>
        step.paths.map((path, pathIndex) => (
          <path
            key={`${step.id}-${pathIndex}`}
            d={path}
            fill="none"
            stroke={index === stepIndex ? lesson.accent : '#5A3A28'}
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )),
      )}
    </svg>
  )
}
