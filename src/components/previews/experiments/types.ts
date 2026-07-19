import type { ComponentType } from 'react'

export type PinExperiment = {
	/** URL ?exp= value */
	id: string
	/** Short label in the lab nav */
	title: string
	/** One-line intent */
	blurb: string
	/** Priority note from the Phase 1 audit */
	phase: '1-high' | '1-med' | '1-low'
	Component: ComponentType
}
