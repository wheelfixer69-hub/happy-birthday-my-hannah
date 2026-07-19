import type { ComponentType } from 'react'
import { AccentPreview } from '../accents/AccentPreview'
import { PinterestPreview } from './PinterestPreview'

/**
 * Isolated preview routes keyed by `?preview=<key>`.
 * Add a new lab here — do not branch the gift render path in App.tsx.
 */
export const PREVIEWS: Record<string, ComponentType> = {
	accents: AccentPreview,
	pinterest: PinterestPreview,
}

export { PinterestPreview } from './PinterestPreview'
export { PreviewShell } from './PreviewShell'
export { PIN_EXPERIMENTS, getPinExperiment } from './experiments'
