import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type Transition, type TargetAndTransition } from 'framer-motion'
import type { ElementType } from 'react'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Photobooth } from './Photobooth'
import { Reveal } from './motion/Reveal'


// framer-motion's polymorphic types overflow TS under strict mode (TS2590),
// same workaround as Navbar's MotionButton.
const MotionSpan = motion.span as ElementType
const MotionDiv = motion.div as ElementType
const MotionP = motion.p as ElementType

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const hidden: TargetAndTransition = { opacity: 0 }
const shown: TargetAndTransition = { opacity: 1 }
const signoffFrom: TargetAndTransition = { opacity: 0, y: 16, filter: 'blur(10px)' }
const signoffTo: TargetAndTransition = { opacity: 1, y: 0, filter: 'blur(0px)' }
const hintT: Transition = { duration: 0.6 }
const signoffT: Transition = { duration: 1.4, delay: 0.3, ease: EASE }

// Auto-open shortly after the birthday sign-off settle (signoffT ≈ 1.7s).
const BOOTH_AUTO_DELAY_MS = 2000
const BOOTH_AUTO_DELAY_REDUCED_MS = 250

// === The petal burst =========================================
// Deterministic "randomness" (same seeded trick as AgeCounter) so
// the burst looks organic but renders identically every time.

type Petal = {
	id: number
	x: number
	y: number
	rotate: number
	scale: number
	delay: number
	duration: number
}

const seeded = (seed: number): number => {
	const value = Math.sin((seed + 1) * 127.1) * 43758.5453
	return value - Math.floor(value)
}

const PETAL_COUNT = 14

const makePetal = (i: number): Petal => {
	const angle = (i / PETAL_COUNT) * Math.PI * 2 + seeded(i) * 0.9
	const distance = 90 + seeded(i * 3 + 1) * 150
	return {
		id: i,
		x: Math.cos(angle) * distance,
		y: Math.sin(angle) * distance * 0.75 - 40 - seeded(i * 7 + 2) * 60,
		rotate: -140 + seeded(i * 11 + 3) * 280,
		scale: 0.55 + seeded(i * 5 + 4) * 0.75,
		delay: seeded(i * 13 + 5) * 0.25,
		duration: 1.6 + seeded(i * 17 + 6) * 1.2,
	}
}

const PETALS: Petal[] = Array.from({ length: PETAL_COUNT }, (_, i) => makePetal(i))

const petalFrom: TargetAndTransition = { opacity: 0, x: 0, y: 0, rotate: 0, scale: 0.4 }

const petalTo = (p: Petal): TargetAndTransition => ({
	opacity: [0, 1, 1, 0],
	x: p.x,
	y: [0, p.y, p.y + 120],
	rotate: p.rotate,
	scale: p.scale,
})

const petalT = (p: Petal): Transition => ({ duration: p.duration, delay: p.delay, ease: 'easeOut' })

/**
 * The wish, now with a payoff. Tap the light: petals burst from the orb,
 * and the site finally says it out loud -- happy birthday -- before the
 * sign-off settles in beneath. Photobooth opens once after the reveal
 * (or via “one more thing”).
 */
export function Closing() {
	const reduced = useReducedMotion()
	const [wished, setWished] = useState<boolean>(false)
	const [boothOpen, setBoothOpen] = useState<boolean>(false)
	const autoBoothFired = useRef(false)

	useEffect(() => {
		if (!wished || autoBoothFired.current) return
		autoBoothFired.current = true
		const delay = reduced ? BOOTH_AUTO_DELAY_REDUCED_MS : BOOTH_AUTO_DELAY_MS
		const id = window.setTimeout(() => setBoothOpen(true), delay)
		return () => window.clearTimeout(id)
	}, [wished, reduced])

	const orbClass = wished ? 'closing__orb is-lit' : 'closing__orb'

	return (
		<section className="scene closing">
			<img src={assetUrl('accents/coquette-moon.png')} className="cq-deco cq-moon-closing" aria-hidden="true" alt="" />
			<img
				src={assetUrl('accents/coquette/bow.png')}
				className="closing__bow-tuck"
				aria-hidden="true"
				alt=""
			/>
			<figure className="closing__tuck" aria-hidden="true">
				<img src={content.polaroids[10]?.src} alt="" />
			</figure>

			<div className="closing__content">
				<Reveal className="chapter closing__chapter"><span className="chapter__no">[05]</span> one last thing // make a wish</Reveal>

				<Reveal className="closing__line" delay={0.1} y={24} blur={14} duration={1.4}>
					{content.closingLine}
				</Reveal>

				<div className="closing__wish">
					<button
						type="button"
						className={orbClass}
						onClick={() => setWished(true)}
						aria-label={content.closingHint}
					>
						<span className="closing__orb-core" />
						<span className="closing__orb-glow" aria-hidden="true" />
					</button>

					{wished ? (
						<div className="closing__petals" aria-hidden="true">
							{PETALS.map((p) => (
								<MotionSpan
									key={p.id}
									className="closing__petal"
									initial={petalFrom}
									animate={petalTo(p)}
									transition={petalT(p)}
								/>
							))}
						</div>
					) : null}

					<AnimatePresence mode="wait">
						{!wished ? (
							<MotionP key="hint" className="closing__hint" initial={hidden} animate={shown} exit={hidden} transition={hintT}>
								{content.closingHint}
							</MotionP>
						) : (
							<MotionDiv key="finale" className="closing__finale" initial={signoffFrom} animate={signoffTo} transition={signoffT}>
								<p className="closing__birthday">happy birthday, {content.name.toLowerCase()}</p>
								<p className="closing__signoff">Always, {content.yourName}</p>
								<button
									type="button"
									className="closing__more"
									onClick={() => setBoothOpen(true)}
								>
									one more thing
								</button>
							</MotionDiv>
						)}
					</AnimatePresence>
				</div>
			</div>

			<Photobooth open={boothOpen} onClose={() => setBoothOpen(false)} />
		</section>
	)
}
