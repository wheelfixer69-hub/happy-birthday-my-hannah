export type PhotoboothSlot = [x: number, y: number, w: number, h: number]

export type PhotoboothFrame = {
	label: string
	w: number
	h: number
	src: string
	slots: PhotoboothSlot[]
}

/** Frame overlays extracted from photobooth.html — PNGs live in public/accents/photobooth/. */
export const PHOTOBOOTH_FRAMES: Record<string, PhotoboothFrame> = {
	coquette: {
		label: 'Coquette',
		w: 736,
		h: 1308,
		src: assetUrl('accents/photobooth/coquette.png'),
		slots: [
			[0.0774, 0.0528, 0.3614, 0.2064],
			[0.0747, 0.3326, 0.3668, 0.2087],
			[0.0734, 0.6063, 0.3641, 0.208],
		],
	},
	sakura: {
		label: 'Sakura · SF',
		w: 735,
		h: 1095,
		src: assetUrl('accents/photobooth/sakura.png'),
		slots: [
			[0.023, 0.085, 0.452, 0.4],
			[0.518, 0.085, 0.462, 0.4],
			[0.023, 0.515, 0.452, 0.392],
			[0.518, 0.515, 0.462, 0.392],
		],
	},
}

export const PHOTOBOOTH_FRAME_KEYS = Object.keys(PHOTOBOOTH_FRAMES)

export const PHOTOBOOTH_FILTERS: Record<string, string> = {
	none: 'none',
	coquette:
		'saturate(1.12) contrast(1.02) brightness(1.05) sepia(.10) hue-rotate(-6deg)',
	film: 'sepia(.34) contrast(1.06) brightness(1.02) saturate(1.05)',
	bw: 'grayscale(1) contrast(1.07) brightness(1.02)',
}

export const PHOTOBOOTH_FILTER_KEYS = [
	{ id: 'none', label: 'natural' },
	{ id: 'coquette', label: 'coquette' },
	{ id: 'film', label: 'film' },
	{ id: 'bw', label: 'b&w' },
] as const
import { assetUrl } from '../lib/assets'
