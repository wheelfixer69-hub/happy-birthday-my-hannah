import { useEffect, useRef, type ReactElement } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

type Rgb = [number, number, number]

type BlushStop = {
	at: number
	/** Soft pink mist color */
	mist: Rgb
	/** Deeper rose puddle */
	rose: Rgb
	/** Strength 0..1 */
	amount: number
}

// Immersive blush — the pink the doodles used to lend, without the drawings.
// Aligned with ColorStory’s scroll chapters.
const STOPS: BlushStop[] = [
	{ at: 0, mist: [246, 228, 234], rose: [230, 170, 195], amount: 0.42 },
	{ at: 0.12, mist: [248, 220, 232], rose: [236, 168, 200], amount: 0.5 },
	{ at: 0.26, mist: [246, 214, 228], rose: [224, 150, 188], amount: 0.54 },
	{ at: 0.4, mist: [244, 210, 224], rose: [212, 128, 187], amount: 0.5 },
	{ at: 0.52, mist: [244, 210, 224], rose: [212, 128, 187], amount: 0.48 },
	{ at: 0.7, mist: [246, 224, 220], rose: [230, 170, 175], amount: 0.38 },
	{ at: 0.86, mist: [245, 218, 228], rose: [220, 155, 185], amount: 0.4 },
	{ at: 1, mist: [246, 234, 236], rose: [222, 180, 196], amount: 0.3 },
]

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
	Math.round(lerp(a[0], b[0], t)),
	Math.round(lerp(a[1], b[1], t)),
	Math.round(lerp(a[2], b[2], t)),
]

const sample = (progress: number): BlushStop => {
	const p = Math.min(Math.max(progress, 0), 1)
	let prev = STOPS[0]
	let next = STOPS[STOPS.length - 1]
	for (let i = 0; i < STOPS.length - 1; i += 1) {
		if (p >= STOPS[i].at && p <= STOPS[i + 1].at) {
			prev = STOPS[i]
			next = STOPS[i + 1]
			break
		}
	}
	const span = Math.max(next.at - prev.at, 0.0001)
	const t = (p - prev.at) / span
	return {
		at: p,
		mist: mix(prev.mist, next.mist, t),
		rose: mix(prev.rose, next.rose, t),
		amount: lerp(prev.amount, next.amount, t),
	}
}

const css = (c: Rgb, a: number): string =>
	`rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`

/**
 * Soft blush immersion that drifts with the story — the pink atmosphere
 * the doodles used to give, without any line drawings.
 */
export function PaperWash(): ReactElement {
	const ref = useRef<HTMLDivElement>(null)
	const reduced = useReducedMotion()

	useEffect(() => {
		const node = ref.current
		if (!node) return

		const paint = (progress: number) => {
			const s = sample(progress)
			const a = s.amount
			node.style.background = [
				`radial-gradient(ellipse 70% 55% at 15% 20%, ${css(s.mist, a * 0.95)}, transparent 72%)`,
				`radial-gradient(ellipse 60% 50% at 88% 28%, ${css(s.rose, a * 0.55)}, transparent 70%)`,
				`radial-gradient(ellipse 55% 48% at 70% 78%, ${css(s.mist, a * 0.75)}, transparent 72%)`,
				`radial-gradient(ellipse 50% 42% at 22% 85%, ${css(s.rose, a * 0.4)}, transparent 70%)`,
				`radial-gradient(ellipse 80% 60% at 50% 50%, ${css(s.mist, a * 0.28)}, transparent 75%)`,
			].join(', ')
		}

		paint(reduced ? 0.34 : 0)
		if (reduced) return

		const trigger = ScrollTrigger.create({
			start: 0,
			end: 'max',
			onUpdate: (self) => paint(self.progress),
		})
		return () => trigger.kill()
	}, [reduced])

	return (
		<div ref={ref} className="paper-wash" aria-hidden="true">
			<svg className="paper-wash__grain" xmlns="http://www.w3.org/2000/svg">
				<filter id="paper-wash-noise">
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.85"
						numOctaves="3"
						stitchTiles="stitch"
					/>
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect width="100%" height="100%" filter="url(#paper-wash-noise)" />
			</svg>
		</div>
	)
}
