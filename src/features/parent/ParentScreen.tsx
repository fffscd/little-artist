import { useRef } from 'react'
import type { Artwork } from '../../storage/storage-types'

type ParentScreenProps = {
  soundEnabled: boolean
  artworks: Artwork[]
  onSoundChange: (enabled: boolean) => void
  onDeleteArtwork: (id: string) => void
  onClearAll: () => void
  onBack: () => void
}

export function ParentScreen({ soundEnabled, artworks, onSoundChange, onDeleteArtwork, onClearAll, onBack }: ParentScreenProps) {
  const clearTimer = useRef<number | undefined>(undefined)
  const startClear = () => { clearTimer.current = window.setTimeout(onClearAll, 3000) }
  const cancelClear = () => window.clearTimeout(clearTimer.current)

  return (
    <main className="parentScreen standardScreen">
      <header className="standardHeader"><button className="roundButton" onClick={onBack} aria-label="返回首页">‹</button><div><span className="eyebrow">给大人看的设置</span><h1>家长区</h1></div></header>
      <section className="settingsCard">
        <div><h2>语音提示</h2><p>使用设备自带中文语音朗读每一步。</p></div>
        <button className={soundEnabled ? 'switch on' : 'switch'} onClick={() => onSoundChange(!soundEnabled)} aria-label="切换语音提示"><span /></button>
      </section>
      <section className="infoCard"><h2>隐私说明</h2><p>课程进度、草稿和作品只保存在当前设备，不会上传。重复添加到主屏幕会形成独立的作品空间。</p></section>
      <section className="infoCard"><h2>添加到主屏幕</h2><ol><li>用 Safari 或 Chrome 打开网站</li><li>点击分享或菜单按钮</li><li>选择“添加到主屏幕”</li></ol></section>
      {artworks.length > 0 && <section className="parentArtworkList"><h2>管理作品</h2>{artworks.map((artwork) => <div key={artwork.id}><span>{new Date(artwork.createdAt).toLocaleDateString('zh-CN')}</span><button onClick={() => onDeleteArtwork(artwork.id)}>删除</button></div>)}</section>}
      <section className="dangerCard"><h2>清除本机内容</h2><p>持续按住三秒，删除全部作品、草稿和进度。</p><button className="dangerButton" aria-label="长按清除全部数据" onPointerDown={startClear} onPointerUp={cancelClear} onPointerLeave={cancelClear} onPointerCancel={cancelClear}>长按清除全部数据</button></section>
    </main>
  )
}
