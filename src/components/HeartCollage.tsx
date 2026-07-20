import { useMemo, useRef, type CSSProperties, type ElementType } from 'react'
import {
	motion,
	useScroll,
	useTransform,
	type MotionValue,
} from 'framer-motion'
import { content, type PhotoContent } from '../data/content'
import { assetUrl } from '../lib/assets'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MotionDiv = motion.div as ElementType

// How many photos gather into the heart (pulled from the polaroid pool).
const FRAME_COUNT = 24
// Overall size of the heart, in vmin units.
const HEART_SCALE = 1.85
// The word that appears once the heart is whole.
const CLOSING_WORD = ''

function seeded(seed: number): number {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
	return x - Math.floor(x)
}

type Slot = {
	heartX: string
	heartY: string
	scatterX: string
	scatterY: string
	rotFrom: number
	rotTo: number
	start: number
	end: number
}

function buildSlots(count: number): Slot[] {
	const slots: Slot[] = []
	for (let index = 0; index < count; index++) {
		const t = (index / count) * Math.PI * 2
		// Classic parametric heart curve, flipped for screen coordinates.
		const hx = 16 * Math.pow(Math.sin(t), 3)
		const hy = -(
			13 * Math.cos(t) -
			5 * Math.cos(2 * t) -
			2 * Math.cos(3 * t) -
			Math.cos(4 * t)
		)
		const heartX = hx * HEART_SCALE
		const heartY = hy * HEART_SCALE - 6
		const scatterX = (seeded(index * 3 + 1) - 0.5) * 150
		const scatterY = (seeded(index * 3 + 2) - 0.5) * 130
		const start = 0.06 + seeded(index * 3 + 3) * 0.26
		slots.push({
			heartX: heartX.toFixed(2) + 'vmin',
			heartY: heartY.toFixed(2) + 'vmin',
			scatterX: scatterX.toFixed(2) + 'vmin',
			scatterY: scatterY.toFixed(2) + 'vmin',
			rotFrom: (seeded(index * 5 + 4) - 0.5) * 44,
			rotTo: (seeded(index * 5 + 5) - 0.5) * 12,
			start,
			end: Math.min(start + 0.48, 0.8),
		})
	}
	return slots
}

type HeartFrameProps = {
	photo: PhotoContent
	slot: Slot
	progress: MotionValue<number>
}

function HeartFrame({ photo, slot, progress }: HeartFrameProps) {
	const x = useTransform(
		progress,
		[slot.start, slot.end],
		[slot.scatterX, slot.heartX],
	)
	const y = useTransform(
		progress,
		[slot.start, slot.end],
		[slot.scatterY, slot.heartY],
	)
	const rotate = useTransform(
		progress,
		[slot.start, slot.end],
		[slot.rotFrom, slot.rotTo],
	)
	const opacity = useTransform(progress, [slot.start, slot.start + 0.1], [0, 1])
	const frameStyle = { x, y, rotate, opacity }

	return (
		<MotionDiv className="heartc__frame" style={frameStyle}>
			<img
				className="heartc__img"
				src={photo.src}
				alt={photo.caption}
				loading="lazy"
			/>
		</MotionDiv>
	)
}

/**
 * The heart of it: her photos drift in loose, then gather into the shape
 * every one of them was always making. One word appears at the centre.
 */
export function HeartCollage() {
	const reduced = useReducedMotion()
	const ref = useRef<HTMLElement>(null)
	const slots = useMemo(() => buildSlots(FRAME_COUNT), [])
	const photos = content.polaroids.slice(0, FRAME_COUNT)

	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ['start start', 'end end'],
	})

	const kickerOpacity = useTransform(
		scrollYProgress,
		[0, 0.06, 0.3, 1],
		[0, 1, 1, 1],
	)
	const wordOpacity = useTransform(scrollYProgress, [0.84, 0.95], [0, 1])
	const wordScale = useTransform(scrollYProgress, [0.84, 0.97], [0.85, 1])
	const kickerStyle = { opacity: kickerOpacity }
	const wordStyle = { opacity: wordOpacity, scale: wordScale }

	if (reduced) {
		return (
			<section className="heartc heartc--static" ref={ref}>
				<div className="heartc__sticky">
					<img
						src={assetUrl('accents/coquette/butterfly.png')}
						className="cq-deco cq-butterfly-heartc"
						aria-hidden="true"
						alt=""
					/>
					<img
						src={assetUrl('accents/coquette/flowers.png')}
						className="cq-deco cq-flowers-heartc"
						aria-hidden="true"
						alt=""
					/>
					<img
						src={assetUrl('accents/coquette-sparkle-dust.png')}
						className="cq-deco cq-dust-heartc"
						aria-hidden="true"
						alt=""
					/>
					<p className="chapter heartc__kicker">all of it, gathered</p>
					<div className="heartc__stage">
						{photos.map((photo, index) => {
							const slot = slots[index]
							const staticStyle: CSSProperties = {
								transform:
									'translate(' +
									slot.heartX +
									', ' +
									slot.heartY +
									') rotate(' +
									slot.rotTo.toFixed(1) +
									'deg)',
							}
							return (
								<div className="heartc__frame" style={staticStyle} key={index}>
									<img
										className="heartc__img"
										src={photo.src}
										alt={photo.caption}
										loading="lazy"
									/>
								</div>
							)
						})}
						<div className="heartc__word-wrap">
							<p className="heartc__word">{CLOSING_WORD}</p>
						</div>
					</div>
				</div>
			</section>
		)
	}

	return (
		<section className="heartc" ref={ref}>
			<div className="heartc__sticky">
				<img
					src={assetUrl('accents/coquette/butterfly.png')}
					className="cq-deco cq-butterfly-heartc"
					aria-hidden="true"
					alt=""
				/>
				<img
					src={assetUrl('accents/coquette/flowers.png')}
					className="cq-deco cq-flowers-heartc"
					aria-hidden="true"
					alt=""
				/>
				<img
					src={assetUrl('accents/coquette-sparkle-dust.png')}
					className="cq-deco cq-dust-heartc"
					aria-hidden="true"
					alt=""
				/>
				<MotionDiv className="chapter heartc__kicker" style={kickerStyle}>
					all of it, gathered
				</MotionDiv>
				<div className="heartc__stage">
					{photos.map((photo, index) => (
						<HeartFrame
							key={index}
							photo={photo}
							slot={slots[index]}
							progress={scrollYProgress}
						/>
					))}
					<div className="heartc__word-wrap">
						<MotionDiv className="heartc__word" style={wordStyle}>
							{CLOSING_WORD}
						</MotionDiv>
					</div>
				</div>
			</div>
		</section>
	)
}
