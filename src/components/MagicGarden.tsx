import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactElement } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

// ==== TUNING KNOBS ============================================
// Size of the butterfly in px. Everything else adapts.
const BUTTERFLY_SIZE = 72
// Ambient dust motes. Keep sparse: this is seasoning, not weather.
const MOTE_COUNT = 10
// Trail pool size + spawn interval (ms). More + lower = denser trail.
const TRAIL_COUNT = 22
const TRAIL_INTERVAL_MS = 70
// ==============================================================

// Deterministic "randomness", same seeded trick as AgeCounter and Closing.
const seeded = (seed: number): number => {
	const value = Math.sin((seed + 1) * 127.1) * 43758.5453
	return value - Math.floor(value)
}

const MOTES: number[] = Array.from({ length: MOTE_COUNT }, (_, i) => i)
const TRAIL: number[] = Array.from({ length: TRAIL_COUNT }, (_, i) => i)

const moteStyle = (i: number): CSSProperties => {
	const left = seeded(i * 3 + 1) * 100
	const top = 8 + seeded(i * 7 + 2) * 84
	const size = 3.5 + seeded(i * 5 + 3) * 4.5
	const delay = seeded(i * 11 + 4) * 8
	const duration = 7 + seeded(i * 13 + 5) * 9
	return {
		left: left.toFixed(2) + '%',
		top: top.toFixed(2) + '%',
		width: size.toFixed(2) + 'px',
		height: size.toFixed(2) + 'px',
		animationDelay: delay.toFixed(2) + 's',
		animationDuration: duration.toFixed(2) + 's',
	}
}

const TWO_PI = Math.PI * 2
const HALF = BUTTERFLY_SIZE / 2

// Every third trail piece is a tiny petal; the rest are gold star-sparkles.
const trailClass = (i: number): string =>
	i % 3 === 0 ? 'mg__trail mg__trail--petal' : 'mg__trail'

/**
 * The magic layer, minimalist edition. A fixed, non-interactive overlay:
 * - a few gold + rose dust motes twinkling in the air (pure CSS)
 * - one butterfly (her) flying down the garden as you scroll,
 *   shedding a trail of gold sparkles and tiny petals that drift
 *   down and fade behind her. The magic exists only where she flies.
 */
export function MagicGarden(): ReactElement | null {
	const butterflyRef = useRef<HTMLDivElement | null>(null)
	const trailPool = useRef<Array<HTMLSpanElement | null>>([])
	const trailIndex = useRef<number>(0)
	const lastSpawn = useRef<number>(0)
	const reduced = useReducedMotion()

	const setTrailRef = (i: number) => (node: HTMLSpanElement | null): void => {
		trailPool.current[i] = node
	}

	useEffect(() => {
		if (reduced) return
		const el = butterflyRef.current
		if (!el) return

		const setX = gsap.quickSetter(el, 'x', 'px') as (v: number) => void
		const setY = gsap.quickSetter(el, 'y', 'px') as (v: number) => void
		const setR = gsap.quickSetter(el, 'rotate', 'deg') as (v: number) => void

		const shed = (cx: number, cy: number): void => {
			const now = performance.now()
			if (now - lastSpawn.current < TRAIL_INTERVAL_MS) return
			lastSpawn.current = now
			const s = trailPool.current[trailIndex.current]
			trailIndex.current = (trailIndex.current + 1) % TRAIL_COUNT
			if (!s) return
			const jx = cx + (seeded(now) - 0.5) * BUTTERFLY_SIZE * 0.9
			const jy = cy + (seeded(now * 1.7) - 0.5) * BUTTERFLY_SIZE * 0.9
			const spin = (seeded(now * 2.3) - 0.5) * 220
			gsap.set(s, { x: jx, y: jy })
			gsap.fromTo(
				s,
				{ opacity: 0.95, scale: 0.35, rotate: 0 },
				{
					opacity: 0,
					scale: 1.15,
					rotate: spin,
					y: '+=34',
					duration: 1.5,
					ease: 'power1.out',
					overwrite: true,
				},
			)
		}

		const place = (progress: number, trail: boolean): void => {
			const vw = window.innerWidth
			const vh = window.innerHeight
			const sway = Math.sin(progress * TWO_PI * 2.2)
			const cx = vw * 0.5 + sway * vw * 0.34
			const cy = vh * 0.14 + (0.5 - 0.5 * Math.cos(progress * TWO_PI * 1.4)) * vh * 0.52
			const bank = Math.cos(progress * TWO_PI * 2.2) * 22
			setX(cx - HALF)
			setY(cy - HALF)
			setR(bank)
			if (trail) shed(cx, cy)
		}

		const trigger = ScrollTrigger.create({
			start: 0,
			end: 'max',
			onUpdate: (self) => place(self.progress, true),
		})

		place(0, false)

		return () => trigger.kill()
	}, [reduced])

	if (reduced) return null

	return (
		<div className="magic-garden" aria-hidden="true">
			{MOTES.map((i) => (
				<span
					key={i}
					className={i % 2 === 0 ? 'mg__mote' : 'mg__mote mg__mote--rose'}
					style={moteStyle(i)}
				/>
			))}

			{TRAIL.map((i) => (
				<span key={i} ref={setTrailRef(i)} className={trailClass(i)} />
			))}

			<div ref={butterflyRef} className="mg__butterfly">
				<span className="mg__bob">
					<svg
						viewBox="0 0 64 64"
						width={BUTTERFLY_SIZE}
						height={BUTTERFLY_SIZE}
						xmlns="http://www.w3.org/2000/svg"
					>
						<g className="mg__wing">
							<path
								className="mg__wing-upper"
								d="M30 30 C 21 9, 3 7, 5 21 C 7 32, 20 35, 30 32 Z"
							/>
							<path
								className="mg__wing-lower"
								d="M30 35 C 20 39, 9 45, 13 52 C 17 58, 27 49, 30 38 Z"
							/>
						</g>
						<g transform="translate(64 0) scale(-1 1)">
							<g className="mg__wing">
								<path
									className="mg__wing-upper"
									d="M30 30 C 21 9, 3 7, 5 21 C 7 32, 20 35, 30 32 Z"
								/>
								<path
									className="mg__wing-lower"
									d="M30 35 C 20 39, 9 45, 13 52 C 17 58, 27 49, 30 38 Z"
								/>
							</g>
						</g>
						<ellipse className="mg__body" cx="32" cy="33" rx="2.4" ry="9" />
						<path
							className="mg__antenna"
							d="M31 25 C 29 20, 26 18, 24 17 M33 25 C 35 20, 38 18, 40 17"
						/>
					</svg>
				</span>
			</div>
		</div>
	)
}