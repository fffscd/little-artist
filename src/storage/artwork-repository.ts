import { runRequest } from './database'
import type { Artwork } from './storage-types'

export function saveArtwork(artwork: Artwork): Promise<IDBValidKey> {
  return runRequest('artworks', 'readwrite', (store) => store.put(artwork, artwork.id))
}

export async function listArtworks(): Promise<Artwork[]> {
  const artworks = await runRequest<Artwork[]>('artworks', 'readonly', (store) => store.getAll())
  return artworks.sort((left, right) => right.createdAt.localeCompare(left.createdAt))
}

export function getArtwork(id: string): Promise<Artwork | undefined> {
  return runRequest('artworks', 'readonly', (store) => store.get(id))
}

export function deleteArtwork(id: string): Promise<undefined> {
  return runRequest('artworks', 'readwrite', (store) => store.delete(id))
}
