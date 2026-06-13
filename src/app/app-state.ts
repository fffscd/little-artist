export type AppState =
  | { screen: 'home' }
  | { screen: 'lesson'; lessonId: string }
  | { screen: 'completion'; artworkId: string }
  | { screen: 'gallery' }
  | { screen: 'parent' }

export type AppAction =
  | { type: 'open-lesson'; lessonId: string }
  | { type: 'complete'; artworkId: string }
  | { type: 'open-gallery' }
  | { type: 'open-parent' }
  | { type: 'go-home' }

export function navigate(_state: AppState, action: AppAction): AppState {
  if (action.type === 'open-lesson') return { screen: 'lesson', lessonId: action.lessonId }
  if (action.type === 'complete') return { screen: 'completion', artworkId: action.artworkId }
  if (action.type === 'open-gallery') return { screen: 'gallery' }
  if (action.type === 'open-parent') return { screen: 'parent' }
  return { screen: 'home' }
}
