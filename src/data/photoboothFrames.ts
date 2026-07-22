export type PhotoboothSlot = {
	cx: number   // center x, fraction of frame w
	cy: number   // center y, fraction of frame h
	w: number    // unrotated width, fraction of frame w
	h: number    // unrotated height, fraction of frame h
	rotate?: number // degrees, clockwise, default 0
}

export type PhotoboothFrame = {
	label: string
	w: number
	h: number
	src: string
	bg?: string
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
		{ cx: 0.0774 + 0.3614/2, cy: 0.0528 + 0.2064/2, w: 0.3614, h: 0.2064 },
		{ cx: 0.0747 + 0.3668/2, cy: 0.3326 + 0.2087/2, w: 0.3668, h: 0.2087 },
		{ cx: 0.0734 + 0.3641/2, cy: 0.6063 + 0.208/2,  w: 0.3641, h: 0.208 },
		],
	},
	sakura: {
		label: 'Sakura · SF',
		w: 735,
		h: 1095,
		src: assetUrl('accents/photobooth/sakura.png'),
		slots: [
			{ cx: 0.023 + 0.452/2, cy: 0.085 + 0.4/2, w: 0.452, h: 0.4 },
			{ cx: 0.518 + 0.462/2, cy: 0.085 + 0.4/2, w: 0.462, h: 0.4 },
			{ cx: 0.023 + 0.452/2, cy: 0.515 + 0.392/2, w: 0.452, h: 0.392 },
			{ cx: 0.518 + 0.462/2, cy: 0.515 + 0.392/2, w: 0.462, h: 0.392 },
		],
	},	
	
	tulip: {
	label: 'Tulip',
	w: 1080,
	h: 1920,
	src: assetUrl('accents/photobooth/front.png'),
	bg: assetUrl('accents/photobooth/background.png'),
	slots: [
			// center-based slots with rotation (degrees)
			{ cx: 0.6333, cy: 0.2633, w: 0.41, h: 0.2682, rotate: 10 },
			{ cx: 0.3019, cy: 0.5149, w: 0.36, h: 0.2161, rotate: -10 },
			{ cx: 0.6273, cy: 0.7422, w: 0.4250, h: 0.2135, rotate: 4 },
	],
},

pixelated: {
	label: 'Pixelated',
	w: 1080,
	h: 1920,
	src: assetUrl('accents/photobooth/birthday-front.png'),
	bg: assetUrl('accents/photobooth/birthday-background.png'),
	
	slots: [
{ cx: 0.3185, cy: 0.2383, w: 0.3504, h: 0.2045 }, // top-left
{ cx: 0.6815, cy: 0.2383, w: 0.3504, h: 0.2045 }, // top-right
{ cx: 0.3190, cy: 0.4852, w: 0.3513, h: 0.2023 }, // mid-left
{ cx: 0.6815, cy: 0.4852, w: 0.3504, h: 0.2023 }, // mid-right
{ cx: 0.3185, cy: 0.7326, w: 0.3504, h: 0.2045 }, // bottom-left
{ cx: 0.6815, cy: 0.7323, w: 0.3504, h: 0.2052 }, // bottom-right
	],
},


}

export const PHOTOBOOTH_FRAME_KEYS = Object.keys(PHOTOBOOTH_FRAMES)

export const PHOTOBOOTH_FILTERS: Record<string, string> = {
	none: 'none',
	coquette: 'saturate(1.12) contrast(1.02) brightness(1.05) sepia(.10) hue-rotate(-6deg)',
	film: 'sepia(.34) contrast(1.06) brightness(1.02) saturate(1.05)',
	bw: 'grayscale(1) contrast(1.07) brightness(1.02)',
	noir: 'grayscale(1) contrast(1.35) brightness(0.92)',
	warm: 'saturate(1.2) sepia(.18) hue-rotate(-4deg) brightness(1.04)',
	cool: 'saturate(1.05) hue-rotate(8deg) brightness(1.02) contrast(1.04)',
	vivid: 'saturate(1.45) contrast(1.12) brightness(1.03)',
	fade: 'saturate(0.75) contrast(0.92) brightness(1.08) sepia(.08)',
	dreamy: 'saturate(1.1) brightness(1.08) contrast(0.95) blur(0.3px)',

	// girly / cute
	bubblegum: 'saturate(1.3) sepia(.22) hue-rotate(-8deg) brightness(1.08) contrast(1.01)',
	strawberrymilk: 'saturate(1.15) sepia(.28) hue-rotate(-10deg) brightness(1.12) contrast(0.96)',
	cottoncandy: 'saturate(1.25) hue-rotate(-5deg) brightness(1.1) contrast(0.94) blur(0.2px)',
	barbiecore: 'saturate(1.55) sepia(.16) hue-rotate(-10deg) contrast(1.08) brightness(1.05)',
	peachy: 'saturate(1.15) sepia(.22) hue-rotate(2deg) brightness(1.07) contrast(0.98)',
	cleanglow: 'brightness(1.12) contrast(0.96) saturate(1.05)',
	kawaii: 'saturate(1.3) hue-rotate(-6deg) brightness(1.1) contrast(1.04)',
	lavenderhaze: 'saturate(1.1) hue-rotate(15deg) brightness(1.05) contrast(0.98) sepia(.05)',
}

export const PHOTOBOOTH_FILTER_KEYS = [
	{ id: 'none', label: 'natural' },
	{ id: 'coquette', label: 'coquette' },
	{ id: 'film', label: 'film' },
	{ id: 'bw', label: 'b&w' },
	{ id: 'noir', label: 'noir' },
	{ id: 'warm', label: 'warm' },
	{ id: 'cool', label: 'cool' },
	{ id: 'vivid', label: 'vivid' },
	{ id: 'fade', label: 'fade' },
	{ id: 'dreamy', label: 'dreamy' },
	{ id: 'bubblegum', label: 'bubblegum' },
	{ id: 'strawberrymilk', label: 'strawberry milk' },
	{ id: 'cottoncandy', label: 'cotton candy' },
	{ id: 'barbiecore', label: 'barbiecore' },
	{ id: 'peachy', label: 'peachy' },
	{ id: 'cleanglow', label: 'clean glow' },
	{ id: 'kawaii', label: 'kawaii' },
	{ id: 'lavenderhaze', label: 'lavender haze' },
] as const

import { assetUrl } from '../lib/assets'
