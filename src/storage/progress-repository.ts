import { runRequest } from './database'
import type { AppSettings, LessonDraft } from './storage-types'

const SETTINGS_KEY = 'main'
const DEFAULT_SETTINGS: AppSettings = { soundEnabled: true, onboardingSeen: false }

export function saveDraft(draft: LessonDraft): Promise<IDBValidKey> {
  return runRequest('drafts', 'readwrite', (store) => store.put(draft, draft.lessonId))
}

export function getDraft(lessonId: string): Promise<LessonDraft | undefined> {
  return runRequest('drafts', 'readonly', (store) => store.get(lessonId))
}

export function deleteDraft(lessonId: string): Promise<undefined> {
  return runRequest('drafts', 'readwrite', (store) => store.delete(lessonId))
}

export function markLessonCompleted(lessonId: string): Promise<IDBValidKey> {
  return runRequest('progress', 'readwrite', (store) => store.put(true, lessonId))
}

export async function getCompletedLessonIds(): Promise<string[]> {
  return runRequest<IDBValidKey[]>('progress', 'readonly', (store) => store.getAllKeys()) as Promise<string[]>
}

export async function getSettings(): Promise<AppSettings> {
  return (await runRequest<AppSettings | undefined>('settings', 'readonly', (store) => store.get(SETTINGS_KEY))) ?? DEFAULT_SETTINGS
}

export function saveSettings(settings: AppSettings): Promise<IDBValidKey> {
  return runRequest('settings', 'readwrite', (store) => store.put(settings, SETTINGS_KEY))
}
