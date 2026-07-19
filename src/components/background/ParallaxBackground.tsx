import {
	useEffect,
	useMemo,
	useState,
	type CSSProperties,
	type ReactElement,
} from 'react'
import {
	motion,
	useMotionValue,
	useScroll,
	useSpring,
	useTransform,
} from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// Ambient element counts. Kept low on purpose: this is background atmosphere,
// not confetti. Halved on mobile for performance.
const BOKEH_DESKTOP = 12
const BOKEH_MOBILE = 6
const PETALS_DESKTOP = 18
const PETALS_MOBILE = 8

// Cursor smoothing for the horizontal drift of the planes.
const POINTER_SPRING = { stiffness: 90, damping: 22, mass: 0.8 }

// === TUNE ME: scroll progress (0 to 1) where the page changes mood.
// The rhythm is: hero (dark) -> letter (light) -> moments (light) ->
// song (dark) -> today (light) -> closing (dark).
// Sections are not all the same height, so nudge these stops until each
// cross-fade lands right at its section boundary.
const TINT_STOPS = [0, 0.13, 0.2, 0.46, 0.53, 0.63, 0.7, 0.79, 0.86, 1]
const DARK_LEVELS = [1, 1, 0, 0, 1, 1, 0, 0, 1, 1]

// === TUNE ME: parallax strength. How far each plane travels over the whole
// scroll (px) and how far it drifts with the cursor (px). The petal plane is
// nearer, so it moves more than the bokeh plane.
const BOKEH_SCROLL_TRAVEL = -140
const PETAL_SCROLL_TRAVEL = -280
const BOKEH_POINTER_SHIFT = 16
const PETAL_POINTER_SHIFT = 34

const ORB_COLORS = [
	'rgba(222, 175, 194, 0.55)',
	'rgba(167, 117, 201, 0.5)',
	'rgba(212, 128, 187, 0.45)',
	'rgba(214, 178, 128, 0.5)',
]

const VARIANTS = ['a', 'b', 'c']

// Deterministic pseudo-random in [0, 1) from an integer seed, so the ambient
// layout is stable across renders instead of reshuffling.
const seeded = (seed: number): number => {
	const v = Math.sin((seed + 1) * 127.1) * 43758.5453
	return v - Math.floor(v)
}

type AmbientItem = {
	style: CSSProperties
	variant: string
}

const buildOrbs = (count: number): Array<AmbientItem> => {
	const orbs: Array<AmbientItem> = []
	for (let i = 0; i < count; i += 1) {
		const size = 70 + seeded(i * 4) * 170
		const color = ORB_COLORS[i % ORB_COLORS.length]
		const style: CSSProperties = {
			left: `${seeded(i * 4 + 1) * 100}%`,
			top: `${seeded(i * 4 + 2) * 100}%`,
			width: `${size}px`,
			height: `${size}px`,
			background: `radial-gradient(circle at 35% 35%, ${color}, rgba(22, 10, 27, 0) 70%)`,
			opacity: 0.4 + seeded(i * 4 + 3) * 0.5,
			animationDuration: `${14 + seeded(i * 5) * 14}s`,
			animationDelay: `${seeded(i * 6) * -20}s`,
		}
		orbs.push({ style, variant: VARIANTS[i % VARIANTS.length] })
	}
	return orbs
}

const buildPetals = (count: number): Array<AmbientItem> => {
	const petals: Array<AmbientItem> = []
	for (let i = 0; i < count; i += 1) {
		const width = 10 + seeded(i * 7) * 9
		const style: CSSProperties = {
			left: `${seeded(i * 7 + 1) * 100}%`,
			width: `${width}px`,
			height: `${width * 1.2}px`,
			opacity: 0.5 + seeded(i * 7 + 2) * 0.45,
			animationDuration: `${15 + seeded(i * 7 + 3) * 13}s`,
			animationDelay: `${seeded(i * 7 + 4) * -28}s`,
		}
		petals.push({ style, variant: VARIANTS[i % VARIANTS.length] })
	}
	return petals
}

/**
 * Whole-page ambient parallax background. A fixed, full-viewport layer behind
 * every section with three depth planes: a tint wash that cross-fades between
 * the site's dark aubergine and light porcelain moods in sync with the scroll
 * position, a far plane of blurred bokeh orbs, and a nearer plane of falling
 * cherry-blossom petals. The planes travel at different rates on scroll and
 * drift gently with the cursor for depth. Purely decorative: pointer-events
 * are disabled and reduced motion collapses it to the static tint wash.
 */
export function ParallaxBackground(): ReactElement {
	const reduced = useReducedMotion()
	const [isDesktop, setIsDesktop] = useState<boolean>(true)
	const { scrollYProgress } = useScroll()

	const pointerX = useMotionValue(0)
	const smoothX = useSpring(pointerX, POINTER_SPRING)

	const darkOpacity = useTransform(scrollYProgress, TINT_STOPS, DARK_LEVELS)

	const bokehY = useTransform(scrollYProgress, [0, 1], [0, BOKEH_SCROLL_TRAVEL])
	const petalY = useTransform(scrollYProgress, [0, 1], [0, PETAL_SCROLL_TRAVEL])
	const bokehX = useTransform(smoothX, (value) => value * BOKEH_POINTER_SHIFT)
	const petalX = useTransform(smoothX, (value) => value * PETAL_POINTER_SHIFT)

	// Ambience reads clearly over the dark sections and stays a whisper over the
	// light ones, so it never fights the foreground content.
	const bokehOpacity = useTransform(darkOpacity, [0, 1], [0.35, 0.9])
	const petalOpacity = useTransform(darkOpacity, [0, 1], [0.28, 0.85])

	useEffect(() => {
		const mq = window.matchMedia('(min-width: 1024px)')
		const update = (): void => {
			setIsDesktop(mq.matches)
		}
		update()
		mq.addEventListener('change', update)
		return () => mq.removeEventListener('change', update)
	}, [])

	useEffect(() => {
		if (reduced || !isDesktop) {
			return
		}
		const onMove = (event: MouseEvent): void => {
			const half = window.innerWidth / 2
			const nx = (event.clientX - half) / half
			pointerX.set(Math.max(-1, Math.min(1, nx)))
		}
		window.addEventListener('mousemove', onMove)
		return () => window.removeEventListener('mousemove', onMove)
	}, [reduced, isDesktop, pointerX])

	const orbs = useMemo(
		() => buildOrbs(isDesktop ? BOKEH_DESKTOP : BOKEH_MOBILE),
		[isDesktop],
	)
	const petals = useMemo(
		() => buildPetals(isDesktop ? PETALS_DESKTOP : PETALS_MOBILE),
		[isDesktop],
	)

	const darkStyle = { opacity: darkOpacity }
	const bokehStyle = { x: bokehX, y: bokehY, opacity: bokehOpacity }
	const petalStyle = { x: petalX, y: petalY, opacity: petalOpacity }

	return (
		<div className="pbg" aria-hidden="true">
			<div className="pbg__wash pbg__wash--light" />
			<motion.div className="pbg__wash pbg__wash--dark" style={darkStyle} />
			{!reduced && (
				<motion.div className="pbg__plane pbg__plane--bokeh" style={bokehStyle}>
					{orbs.map((orb, index): ReactElement => (
						<div
							key={index}
							className={`pbg__orb pbg__orb--${orb.variant}`}
							style={orb.style}
						/>
					))}
				</motion.div>
			)}
			{!reduced && (
				<motion.div className="pbg__plane pbg__plane--petals" style={petalStyle}>
					{petals.map((petal, index): ReactElement => (
						<div
							key={index}
							className={`pbg__petal pbg__petal--${petal.variant}`}
							style={petal.style}
						/>
					))}
				</motion.div>
			)}
		</div>
	)
}