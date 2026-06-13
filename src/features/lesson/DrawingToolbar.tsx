import { useRef } from 'react'
import type { DrawingTool } from '../../drawing/drawing-types'

const COLORS = ['#5A3A28', '#E66B3D', '#F2B84B', '#7EA68A', '#4D9DBC', '#8B77B5']
const WIDTHS = [6, 10, 16]

type DrawingToolbarProps = {
  color: string
  width: number
  tool: DrawingTool
  canUndo: boolean
  onColorChange: (color: string) => void
  onWidthChange: (width: number) => void
  onToolChange: (tool: DrawingTool) => void
  onUndo: () => void
  onClear: () => void
}

export function DrawingToolbar({ color, width, tool, canUndo, onColorChange, onWidthChange, onToolChange, onUndo, onClear }: DrawingToolbarProps) {
  const clearTimer = useRef<number | undefined>(undefined)
  const startClear = () => { clearTimer.current = window.setTimeout(onClear, 2000) }
  const stopClear = () => window.clearTimeout(clearTimer.current)

  return (
    <div className="drawingToolbar" aria-label="画笔工具">
      <div className="colorTools" aria-label="画笔颜色">
        {COLORS.map((item) => <button key={item} className={color === item && tool === 'brush' ? 'selected' : ''} style={{ '--swatch': item } as React.CSSProperties} onClick={() => { onColorChange(item); onToolChange('brush') }} aria-label={`选择颜色${item}`} />)}
      </div>
      <div className="widthTools" aria-label="画笔粗细">
        {WIDTHS.map((item) => <button key={item} className={width === item ? 'selected' : ''} onClick={() => onWidthChange(item)} aria-label={`画笔粗细${item}`}><i style={{ width: item, height: item }} /></button>)}
      </div>
      <button className={tool === 'eraser' ? 'toolButton selected' : 'toolButton'} onClick={() => onToolChange(tool === 'eraser' ? 'brush' : 'eraser')} aria-label="橡皮">⌫</button>
      <button className="toolButton" onClick={onUndo} disabled={!canUndo} aria-label="撤销">↶</button>
      <button className="toolButton clearButton" aria-label="长按清空画布" onPointerDown={startClear} onPointerUp={stopClear} onPointerLeave={stopClear} onPointerCancel={stopClear}>清空</button>
    </div>
  )
}
