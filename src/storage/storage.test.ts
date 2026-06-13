import { beforeEach, describe, expect, it } from 'vitest'
import { clearAllData } from './database'
import { listArtworks, saveArtwork } from './artwork-repository'
import { getDraft, saveDraft } from './progress-repository'

describe('local storage repositories', () => {
  beforeEach(clearAllData)

  it('保存并恢复课程草稿', async () => {
    const draft = { lessonId: 'sun', stepIndex: 1, strokes: [], updatedAt: '2026-06-13T00:00:00.000Z' }
    await saveDraft(draft)
    await expect(getDraft('sun')).resolves.toEqual(draft)
  })

  it('按最新时间排列作品', async () => {
    const oldArtwork = { id: 'old', lessonId: 'sun', createdAt: '2026-06-12T00:00:00.000Z', strokes: [], preview: new Blob() }
    const newArtwork = { id: 'new', lessonId: 'apple', createdAt: '2026-06-13T00:00:00.000Z', strokes: [], preview: new Blob() }
    await saveArtwork(oldArtwork)
    await saveArtwork(newArtwork)
    await expect(listArtworks()).resolves.toMatchObject([{ id: 'new' }, { id: 'old' }])
  })
})
