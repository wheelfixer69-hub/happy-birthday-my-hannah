import {
	useEffect,
	useRef,
	useState,
	type CSSProperties,
	type ElementType,
	type ReactElement,
	type ReactNode,
	type SyntheticEvent,
} from 'react'
import {
	motion,
	useInView,
	useMotionValue,
	useScroll,
	useSpring,
	useTransform,
	type MotionValue,
} from 'framer-motion'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'
import { Reveal } from './motion/Reveal'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Alias motion.div to a loose component type. framer-motion's native
// motion.* prop types are so large that type-checking their JSX children
// overflows TS (ts2590); this keeps the runtime motion behaviour intact.
const MotionDiv = motion.div as ElementType

// Cursor smoothing for the parallax drift.
const POINTER_SPRING = { stiffness: 120, damping: 20, mass: 0.6 }

// === TUNE ME: how far (px) the cursor nudges each reel. The bottom reel
// moves more than the top one, which is what sells the depth.
const PARALLAX_SHIFT = 14
const REEL_DEPTHS = [0.55, 1]

// === TUNE ME: each card's resting tilt is a seeded value within
// plus/minus TILT_RANGE / 2 degrees, so the reels feel hand-placed.
const TILT_RANGE = 11

// Deterministic pseudo-random in [0, 1) from an integer seed, so the tilts
// are stable across renders instead of reshuffling on every state change.
const seeded = (seed: number): number => {
	const v = Math.sin((seed + 1) * 127.1) * 43758.5453
	return v - Math.floor(v)
}

// If a photo file is missing, the caption placeholder stays visible instead.
const hidePlaceholder = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

type ParallaxLayerProps = {
	smoothX: MotionValue<number>
	smoothY: MotionValue<number>
	depth: number
	shift: number
	children: ReactNode
}

// A cursor-parallax carrier: shifts its children by depth * shift as the
// smoothed pointer values move, giving each reel its own sense of distance.
function ParallaxLayer({
	smoothX,
	smoothY,
	depth,
	shift,
	children,
}: ParallaxLayerProps): ReactElement {
	const x = useTransform(smoothX, (value) => value * depth * shift)
	const y = useTransform(smoothY, (value) => value * depth * shift)
	const layerStyle = { x, y }
	return (
		<motion.div className="reel__parallax" style={layerStyle}>
			{children}
		</motion.div>
	)
}

/**
 * Years. A single huge number counts up the moment it enters view while two
 * slow film reels of polaroids drift past above and below it, adapted from
 * the infinite image marquee seen on award-winning studio sites. Each reel
 * lives in its own band, so no photo can ever cover the counter or be
 * cropped by the viewport; the reels drift in opposite directions, pause
 * when hovered, and lean gently with the cursor for depth. Reduced motion
 * falls back to a calm static row.
 */
export function AgeCounter(): ReactElement {
	const ref = useRef<HTMLElement>(null)
	const inView = useInView(ref, { once: true, amount: 0.5 })
	const reduced = useReducedMotion()
	const [value, setValue] = useState<number>(0)

	const pointerX = useMotionValue(0)
	const pointerY = useMotionValue(0)
	const smoothX = useSpring(pointerX, POINTER_SPRING)
	const smoothY = useSpring(pointerY, POINTER_SPRING)

	// The dive hands the camera to this scene: as the section scrolls in,
// everything inside blooms from half-size to full, so arriving here
// feels like the last stretch of the zoom rather than a page scroll.
	const { scrollYProgress: entry } = useScroll({
		target: ref,
		offset: ['start end', 'start start'],
	})
	const entryScale = useTransform(entry, [0, 1], [0.52, 1])
	const entryOpacity = useTransform(entry, [0, 0.65], [0, 1])
	const zoomStyle = { scale: entryScale, opacity: entryOpacity }

	useEffect(() => {
		if (!inView) {
			return
		}
		const target = content.age
		const duration = 1800
		const startTime = performance.now()
		let frameId = 0
		const tick = (now: number): void => {
			const progress = Math.min((now - startTime) / duration, 1)
			const eased = 1 - Math.pow(1 - progress, 3)
			setValue(Math.round(eased * target))
			if (progress < 1) {
				frameId = requestAnimationFrame(tick)
			}
		}
		frameId = requestAnimationFrame(tick)
		return () => cancelAnimationFrame(frameId)
	}, [inView])

	useEffect(() => {
		if (reduced) {
			return
		}
		const onMove = (event: MouseEvent): void => {
			const node = ref.current
			if (!node) {
				return
			}
			const rect = node.getBoundingClientRect()
			const nx = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)
			const ny = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2)
			pointerX.set(Math.max(-1, Math.min(1, nx)))
			pointerY.set(Math.max(-1, Math.min(1, ny)))
		}
		window.addEventListener('mousemove', onMove)
		return () => window.removeEventListener('mousemove', onMove)
	}, [reduced, pointerX, pointerY])

	const photos = content.polaroids
	const half = Math.ceil(photos.length / 2)
	const reels = [photos.slice(0, half), photos.slice(half)]
	const reelClasses = [
		'age__reel age__reel--top',
		'age__reel age__reel--bottom',
	]

	const reelHidden = { opacity: 0, y: 26 }
	const reelShown = { opacity: 1, y: 0 }

	return (
		<section className="scene age" ref={ref}>
			<MotionDiv className="age__zoom" style={reduced ? undefined : zoomStyle}>
			<img
				src={assetUrl('accents/coquette-sparkle-dust.png')}
				className="cq-deco cq-dust-age"
				aria-hidden="true"
				alt=""
			/>
			{!reduced &&
				reels.map((reel, reelIndex): ReactElement => {
					const reelTransition = {
						duration: 1.2,
						ease: 'easeOut',
						delay: reelIndex * 0.2,
					}
					return (
						<MotionDiv
							key={reelIndex}
							className={reelClasses[reelIndex]}
							initial={reelHidden}
							animate={inView ? reelShown : reelHidden}
							transition={reelTransition}
						>
							<ParallaxLayer
								smoothX={smoothX}
								smoothY={smoothY}
								depth={REEL_DEPTHS[reelIndex]}
								shift={PARALLAX_SHIFT}
							>
								<div className="age__track">
									{[0, 1].map((copy): ReactElement => (
										<div
											className="age__set"
											key={copy}
											aria-hidden={copy === 1}
										>
											{reel.map((photo, index): ReactElement => {
												const tilt =
													(seeded(reelIndex * 40 + index) - 0.5) * TILT_RANGE
												const size =
													index % 3 === 0 ? 'lg' : index % 3 === 1 ? 'sm' : 'md'
												const cardStyle = {
													'--tilt': tilt.toFixed(1) + 'deg',
												} as CSSProperties
												return (
													<figure
														className={`polaroid polaroid--${size}`}
														key={index}
														style={cardStyle}
													>
														<div className="polaroid__photo">
															<span className="polaroid__placeholder">
																{photo.caption}
															</span>
															<img
																className="polaroid__img"
																src={photo.src}
																alt={photo.caption}
																loading="lazy"
																onError={hidePlaceholder}
															/>
														</div>
														<figcaption className="polaroid__caption">
															{photo.caption}
														</figcaption>
													</figure>
												)
											})}
										</div>
									))}
								</div>
							</ParallaxLayer>
						</MotionDiv>
					)
				})}

			<div className="age__content">
				<Reveal className="chapter age__chapter">IV — Today</Reveal>
				<div className="age__number">{value}</div>
				<Reveal className="age__label" delay={0.1}>
					{content.ageLabel}
				</Reveal>

				{reduced && (
					<div className="polaroids polaroids--static age__static">
						{photos.map((photo, index): ReactElement => (
							<figure className="polaroid" key={index}>
								<div className="polaroid__photo">
									<span className="polaroid__placeholder">
										{photo.caption}
									</span>
									<img
										className="polaroid__img"
										src={photo.src}
										alt={photo.caption}
										onError={hidePlaceholder}
									/>
								</div>
								<figcaption className="polaroid__caption">
									{photo.caption}
								</figcaption>
							</figure>
						))}
					</div>
				)}
			</div>
		</MotionDiv>
		</section>
	)
}
