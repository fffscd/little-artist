import { useEffect, useState } from 'react'
import type { Lesson } from '../../content/lesson-types'
import { DrawingCanvas } from '../../drawing/DrawingCanvas'
import { undo } from '../../drawing/drawing-model'
import type { DrawingTool, Stroke } from '../../drawing/drawing-types'
import { isSpeechSupported, speak } from '../../speech/speak'
import type { LessonDraft } from '../../storage/storage-types'
import { DrawingToolbar } from './DrawingToolbar'
import { StepGuide } from './StepGuide'

type LessonScreenProps = {
  lesson: Lesson
  initialDraft: LessonDraft | null
  soundEnabled: boolean
  onComplete: (strokes: Stroke[]) => void
  onExit: () => void
  onDraftChange: (draft: LessonDraft) => void
}

export function LessonScreen({ lesson, initialDraft, soundEnabled, onComplete, onExit, onDraftChange }: LessonScreenProps) {
  const [stepIndex, setStepIndex] = useState(initialDraft?.stepIndex ?? 0)
  const [strokes, setStrokes] = useState<Stroke[]>(initialDraft?.strokes ?? [])
  const [color, setColor] = useState('#5A3A28')
  const [width, setWidth] = useState(10)
  const [tool, setTool] = useState<DrawingTool>('brush')
  const step = lesson.steps[stepIndex]

  useEffect(() => speak(step.voiceText, soundEnabled), [soundEnabled, step.voiceText])

  const saveDraft = (nextStrokes = strokes, nextStep = stepIndex) => {
    onDraftChange({ lessonId: lesson.id, stepIndex: nextStep, strokes: nextStrokes, updatedAt: new Date().toISOString() })
  }

  const changeStrokes = (next: Stroke[]) => {
    setStrokes(next)
    saveDraft(next)
  }

  const changeStep = (next: number) => {
    setStepIndex(next)
    saveDraft(strokes, next)
  }

  const exit = () => {
    saveDraft()
    onExit()
  }

  return (
    <main className="lessonScreen">
      <header className="lessonHeader">
        <button className="roundButton" onClick={exit} aria-label="返回首页">‹</button>
        <div><span className="eyebrow">正在画</span><h1>{lesson.title}</h1></div>
        {isSpeechSupported() ? <button className="roundButton" onClick={() => speak(step.voiceText, true)} aria-label="朗读提示">♪</button> : <span />}
      </header>
      <div className="lessonWorkspace">
        <StepGuide lesson={lesson} stepIndex={stepIndex} />
        <section className="canvasPanel">
          <div className="paperLabel">我的画纸</div>
          <DrawingCanvas strokes={strokes} color={color} width={width} tool={tool} onChange={changeStrokes} />
          <DrawingToolbar color={color} width={width} tool={tool} canUndo={strokes.length > 0} onColorChange={setColor} onWidthChange={setWidth} onToolChange={setTool} onUndo={() => changeStrokes(undo(strokes))} onClear={() => changeStrokes([])} />
        </section>
      </div>
      <nav className="stepNavigation" aria-label="课程步骤">
        <button onClick={() => changeStep(Math.max(0, stepIndex - 1))} disabled={stepIndex === 0}>上一步</button>
        {stepIndex === lesson.steps.length - 1
          ? <button className="primaryButton" onClick={() => onComplete(strokes)}>完成作品</button>
          : <button className="primaryButton" onClick={() => changeStep(stepIndex + 1)}>下一步</button>}
      </nav>
    </main>
  )
}
