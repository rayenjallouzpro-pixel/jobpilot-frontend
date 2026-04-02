/**
 * URL publique du backend (NEXT_PUBLIC_* est injecté au build).
 * Accepte une valeur avec ou sans schéma (ex. Railway sans "https://").
 */
export function getPublicApiUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001').trim()
  if (/^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, '')
  }
  const host = raw.replace(/^\/+/, '')
  if (/localhost|127\.0\.0\.1/i.test(host)) {
    return `http://${host}`.replace(/\/+$/, '')
  }
  return `https://${host}`.replace(/\/+$/, '')
}
