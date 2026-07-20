const base = import.meta.env.BASE_URL

/** Resolves an asset stored in /public for both local development and Pages. */
export const assetUrl = (path: string): string => `${base}${path}`
