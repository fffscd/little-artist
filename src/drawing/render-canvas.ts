import type { Stroke } from './drawing-types'

export function renderCanvas(canvas: HTMLCanvasElement, strokes: Stroke[]): void {
  const rect = canvas.getBoundingClientRect()
  if (!rect.width || !rect.height) return
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.round(rect.width * ratio)
  canvas.height = Math.round(rect.height * ratio)
  const context = canvas.getContext('2d')
  if (!context) return
  context.scale(ratio, ratio)
  context.clearRect(0, 0, rect.width, rect.height)
  context.lineCap = 'round'
  context.lineJoin = 'round'

  for (const stroke of strokes) {
    if (!stroke.points.length) continue
    context.save()
    context.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over'
    context.strokeStyle = stroke.color
    context.lineWidth = stroke.width
    context.beginPath()
    const first = stroke.points[0]
    context.moveTo(first.x * rect.width, first.y * rect.height)
    for (const point of stroke.points.slice(1)) context.lineTo(point.x * rect.width, point.y * rect.height)
    if (stroke.points.length === 1) context.lineTo(first.x * rect.width + 0.1, first.y * rect.height + 0.1)
    context.stroke()
    context.restore()
  }
}
