export type Point = { x: number; y: number; pressure: number }

export type DrawingTool = 'brush' | 'eraser'

export type Stroke = {
  id: string
  color: string
  width: number
  tool: DrawingTool
  points: Point[]
}
