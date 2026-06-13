import type { DrawingTool, Point, Stroke } from './drawing-types'

type CanvasRect = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>

export function toNormalizedPoint(clientX: number, clientY: number, rect: CanvasRect, pressure = 0.5): Point {
  const x = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  const y = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
  return { x, y, pressure: pressure || 0.5 }
}

export function createStroke(color: string, width: number, tool: DrawingTool): Stroke {
  return { id: crypto.randomUUID(), color, width, tool, points: [] }
}

export function addPoint(stroke: Stroke, point: Point): Stroke {
  return { ...stroke, points: [...stroke.points, point] }
}

export function undo(strokes: Stroke[]): Stroke[] {
  return strokes.slice(0, -1)
}
