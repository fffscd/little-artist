import { useEffect, useRef } from 'react'
import { addPoint, createStroke, toNormalizedPoint } from './drawing-model'
import { renderCanvas } from './render-canvas'
import type { DrawingTool, Stroke } from './drawing-types'

type DrawingCanvasProps = {
  strokes: Stroke[]
  color: string
  width: number
  tool: DrawingTool
  onChange: (strokes: Stroke[]) => void
}

export function DrawingCanvas({ strokes, color, width, tool, onChange }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeStroke = useRef<Stroke | null>(null)
  const activePointer = useRef<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderCanvas(canvas, strokes)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => renderCanvas(canvas, strokes))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [strokes])

  const addEventPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const stroke = activeStroke.current
    if (!stroke) return
    activeStroke.current = addPoint(stroke, toNormalizedPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect(), event.pressure))
    renderCanvas(event.currentTarget, [...strokes, activeStroke.current])
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== null) return
    activePointer.current = event.pointerId
    activeStroke.current = createStroke(color, width, tool)
    event.currentTarget.setPointerCapture?.(event.pointerId)
    addEventPoint(event)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== event.pointerId) return
    addEventPoint(event)
  }

  const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointer.current !== event.pointerId || !activeStroke.current) return
    addEventPoint(event)
    onChange([...strokes, activeStroke.current])
    activeStroke.current = null
    activePointer.current = null
  }

  const cancelStroke = () => {
    activeStroke.current = null
    activePointer.current = null
    if (canvasRef.current) renderCanvas(canvasRef.current, strokes)
  }

  return (
    <canvas
      ref={canvasRef}
      className="drawingCanvas"
      aria-label="画画区域"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={cancelStroke}
    />
  )
}
