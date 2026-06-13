import { useEffect, useState } from 'react'
import { getLesson } from '../content/lessons'
import type { Stroke } from '../drawing/drawing-types'
import { CompletionScreen } from '../features/completion/CompletionScreen'
import { GalleryScreen } from '../features/gallery/GalleryScreen'
import { HomeScreen } from '../features/home/HomeScreen'
import { LessonScreen } from '../features/lesson/LessonScreen'
import { ParentScreen } from '../features/parent/ParentScreen'
import { deleteArtwork, listArtworks, saveArtwork } from '../storage/artwork-repository'
import { clearAllData } from '../storage/database'
import { deleteDraft, getCompletedLessonIds, getDraft, getSettings, markLessonCompleted, saveDraft, saveSettings } from '../storage/progress-repository'
import type { AppSettings, Artwork, LessonDraft } from '../storage/storage-types'
import { navigate, type AppAction, type AppState } from './app-state'

const DEFAULT_SETTINGS: AppSettings = { soundEnabled: true, onboardingSeen: false }

function createArtworkPreview(strokes: Stroke[]): Blob {
  const lines = strokes.map((stroke) => {
    const points = stroke.points.map((point) => `${point.x * 100},${point.y * 100}`).join(' ')
    const color = stroke.tool === 'eraser' ? '#FFFCF5' : stroke.color
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${stroke.width / 4}" stroke-linecap="round" stroke-linejoin="round"/>`
  }).join('')
  return new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#FFFCF5"/>${lines}</svg>`], { type: 'image/svg+xml' })
}

export function App() {
  const [state, setState] = useState<AppState>({ screen: 'home' })
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([])
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [draft, setDraft] = useState<LessonDraft | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getSettings(), getCompletedLessonIds(), listArtworks()])
      .then(([nextSettings, nextCompleted, nextArtworks]) => {
        setSettings(nextSettings)
        setCompletedLessonIds(nextCompleted)
        setArtworks(nextArtworks)
      })
      .catch(() => setError('请让大人帮忙检查作品保存'))
      .finally(() => setLoading(false))
  }, [])

  const dispatch = (action: AppAction) => setState((current) => navigate(current, action))
  const showError = () => setError('请让大人帮忙保存作品')

  const openLesson = async (lessonId: string) => {
    try {
      setDraft((await getDraft(lessonId)) ?? null)
    } catch {
      setDraft(null)
      showError()
    }
    dispatch({ type: 'open-lesson', lessonId })
  }

  const updateSettings = async (next: AppSettings) => {
    setSettings(next)
    try { await saveSettings(next) } catch { showError() }
  }

  const saveLessonDraft = async (nextDraft: LessonDraft) => {
    setDraft(nextDraft)
    try { await saveDraft(nextDraft) } catch { showError() }
  }

  const completeLesson = async (lessonId: string, strokes: Stroke[]) => {
    const artwork: Artwork = {
      id: crypto.randomUUID(),
      lessonId,
      createdAt: new Date().toISOString(),
      strokes,
      preview: createArtworkPreview(strokes),
    }
    setArtworks((current) => [artwork, ...current])
    setCompletedLessonIds((current) => current.includes(lessonId) ? current : [...current, lessonId])
    try {
      await Promise.all([saveArtwork(artwork), markLessonCompleted(lessonId), deleteDraft(lessonId)])
    } catch { showError() }
    setDraft(null)
    dispatch({ type: 'complete', artworkId: artwork.id })
  }

  const removeArtwork = async (id: string) => {
    setArtworks((current) => current.filter((artwork) => artwork.id !== id))
    try { await deleteArtwork(id) } catch { showError() }
  }

  const resetAll = async () => {
    try {
      await clearAllData()
      setArtworks([])
      setCompletedLessonIds([])
      setSettings(DEFAULT_SETTINGS)
      setDraft(null)
      dispatch({ type: 'go-home' })
    } catch { showError() }
  }

  if (loading) return <main className="loadingScreen" aria-live="polite">正在准备画纸…</main>

  const errorBanner = error ? <div className="errorBanner" role="alert">{error}<button onClick={() => setError('')} aria-label="关闭提示">×</button></div> : null

  if (state.screen === 'lesson') {
    const lesson = getLesson(state.lessonId)
    if (!lesson) return null
    return <>{errorBanner}<LessonScreen key={lesson.id} lesson={lesson} initialDraft={draft} soundEnabled={settings.soundEnabled} onComplete={(strokes) => completeLesson(lesson.id, strokes)} onExit={() => dispatch({ type: 'go-home' })} onDraftChange={saveLessonDraft} /></>
  }

  if (state.screen === 'completion') {
    const artwork = artworks.find((item) => item.id === state.artworkId)
    const lesson = artwork ? getLesson(artwork.lessonId) : undefined
    if (!artwork || !lesson) return null
    return <>{errorBanner}<CompletionScreen artwork={artwork} lesson={lesson} onHome={() => dispatch({ type: 'go-home' })} onAgain={() => openLesson(lesson.id)} /></>
  }

  if (state.screen === 'gallery') return <>{errorBanner}<GalleryScreen artworks={artworks} onBack={() => dispatch({ type: 'go-home' })} /></>
  if (state.screen === 'parent') return <>{errorBanner}<ParentScreen soundEnabled={settings.soundEnabled} artworks={artworks} onSoundChange={(soundEnabled) => updateSettings({ ...settings, soundEnabled })} onDeleteArtwork={removeArtwork} onClearAll={resetAll} onBack={() => dispatch({ type: 'go-home' })} /></>

  return <>{errorBanner}<HomeScreen completedLessonIds={completedLessonIds} showOnboarding={!settings.onboardingSeen} onDismissOnboarding={() => updateSettings({ ...settings, onboardingSeen: true })} onOpenLesson={openLesson} onOpenGallery={() => dispatch({ type: 'open-gallery' })} onOpenParent={() => dispatch({ type: 'open-parent' })} /></>
}
