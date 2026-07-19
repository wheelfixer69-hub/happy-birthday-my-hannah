import { useEffect, useRef, type ReactElement } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

type Rgb = [number, number, number]

type Stop = { at: number; top: Rgb; bottom: Rgb }

// === TUNE ME: the color story. One porcelain-and-rose family from start to
// finish -- no dark/light flips, just the same world slowly warming and
// cooling as the page tells its story. `at` is page scroll progress (0..1).
const STOPS: Stop[] = [
	{ at: 0, top: [246, 241, 239], bottom: [244, 233, 231] }, // porcelain -- the overture
	{ at: 0.16, top: [246, 237, 233], bottom: [241, 222, 224] }, // first blush -- the letter
	{ at: 0.34, top: [244, 229, 228], bottom: [236, 209, 217] }, // blossom -- moments
	{ at: 0.52, top: [242, 222, 224], bottom: [231, 196, 210] }, // full rose -- her song
	{ at: 0.7, top: [244, 228, 220], bottom: [238, 212, 196] }, // golden hour -- today
	{ at: 0.86, top: [243, 225, 226], bottom: [232, 203, 213] }, // deep blush -- the wish
	{ at: 1, top: [246, 240, 238], bottom: [240, 224, 226] }, // porcelain again -- rest
]

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
	Math.round(lerp(a[0], b[0], t)),
	Math.round(lerp(a[1], b[1], t)),
	Math.round(lerp(a[2], b[2], t)),
]

const css = (c: Rgb): string => 'rgb(' + c[0] + ', ' + c[1] + ', ' + c[2] + ')'

const sample = (progress: number): { top: Rgb; bottom: Rgb } => {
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
		top: mix(prev.top, next.top, t),
		bottom: mix(prev.bottom, next.bottom, t),
	}
}

/**
 * The color story. A fixed, full-viewport gradient behind every section that
 * drifts through one seamless porcelain-and-rose family as you scroll. This
 * replaces the old per-section dark/light backgrounds: sections are now
 * transparent and float inside this single world. Reduced motion gets a calm
 * static porcelain gradient.
 */
export function ColorStory(): ReactElement {
	const ref = useRef<HTMLDivElement>(null)
	const reduced = useReducedMotion()

	useEffect(() => {
		const node = ref.current
		if (!node) {
			return
		}
		const paint = (progress: number): void => {
			const colors = sample(progress)
			node.style.background =
				'linear-gradient(180deg, ' +
				css(colors.top) +
				' 0%, ' +
				css(colors.bottom) +
				' 100%)'
		}
		paint(0)
		if (reduced) {
			return
		}
		const trigger = ScrollTrigger.create({
			start: 0,
			end: 'max',
			onUpdate: (self) => paint(self.progress),
		})
		return () => trigger.kill()
	}, [reduced])

	return <div ref={ref} className="color-story" aria-hidden="true" />
}