import {
	useRef,
	type CSSProperties,
	type ElementType,
	type ReactElement,
	type SyntheticEvent,
} from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { content } from '../data/content'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MotionDiv = motion.div as ElementType

// === TUNE ME ===============================================================
// Which polaroids appear in the dive (indexes into content.polaroids).
// The FIRST one is the center window you dive through — pick her best.
const PICKS = [0, 3, 5, 8, 11, 14, 18]
// The line that appears once the center photo fills the screen.
const CLOSING_LINE = 'every memory leads back to you'
// ===========================================================================

// Window layout around the center, in viewport units (Exo Ape pattern).
const FRAMES: Array<CSSProperties> = [
	{}, // center — the window you dive through
	{ top: '-30vh', left: '5vw', width: '35vw', height: '30vh' },
	{ top: '-10vh', left: '-25vw', width: '20vw', height: '45vh' },
	{ left: '27.5vw', width: '25vw', height: '25vh' },
	{ top: '27.5vh', left: '5vw', width: '20vw', height: '25vh' },
	{ top: '27.5vh', left: '-22.5vw', width: '30vw', height: '25vh' },
	{ top: '22.5vh', left: '25vw', width: '15vw', height: '15vh' },
]

const hideBrokenImage = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * The dive. A sticky viewport over a tall scroll runway; seven photo windows
 * all scale up at different speeds as you scroll (the zoom parallax made
 * famous by Exo Ape), until the center photo fills the screen and a single
 * handwritten line fades in over it. The ending is a handoff instead of a
 * cut: the line flies past the camera, the veil and the windows dissolve,
 * and the age scene (which blooms in from half-size) receives the zoom.
 */
export function ThreeDSlider(): ReactElement {
	const containerRef = useRef<HTMLDivElement>(null)
	const reduced = useReducedMotion()
	const { scrollYProgress } = useScroll({
		target: containerRef,
		offset: ['start start', 'end end'],
	})

	// The center window reaches exactly full-screen at 4x (25vw/25vh base);
	// everything else overshoots past the edges at its own pace.
	const scaleHero = useTransform(scrollYProgress, [0, 1], [1, 4])
	const scaleB = useTransform(scrollYProgress, [0, 1], [1, 5])
	const scaleC = useTransform(scrollYProgress, [0, 1], [1, 6])
	const scaleD = useTransform(scrollYProgress, [0, 1], [1, 5])
	const scaleE = useTransform(scrollYProgress, [0, 1], [1, 6])
	const scaleF = useTransform(scrollYProgress, [0, 1], [1, 8])
	const scaleG = useTransform(scrollYProgress, [0, 1], [1, 9])
	const scales = [scaleHero, scaleB, scaleC, scaleD, scaleE, scaleF, scaleG]

	const kickerOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])
	// The veil holds the closing line for a beat, then dissolves so the pin
	// releases on a bare backdrop instead of a dark screen.
	const veilOpacity = useTransform(
		scrollYProgress,
		[0.72, 0.86, 0.93, 1],
		[0, 1, 1, 0],
	)
	// The words grow past the camera — the dive continues through them.
	const lineScale = useTransform(scrollYProgress, [0.82, 1], [1, 2.3])
	// The photo windows dissolve at the very end; the age scene zooms in
	// from that same emptiness, so the handoff reads as one camera move.
	const windowsOpacity = useTransform(scrollYProgress, [0.9, 0.985], [1, 0])

	const photos = PICKS.map(
		(pick) => content.polaroids[pick % content.polaroids.length],
	)

	if (reduced) {
		return <></>
	}

	return (
		<div className="zoomp" ref={containerRef}>
			<div className="zoomp__sticky">
				<MotionDiv
					className="chapter zoomp__kicker"
					style={ { opacity: kickerOpacity } }
				>
					closer — look closer
				</MotionDiv>
				{photos.map(
					(photo, index): ReactElement => (
						<MotionDiv
							className="zoomp__el"
							key={index}
							style={ { scale: scales[index], opacity: windowsOpacity } }
						>
							<div
								className={
									index === 0
										? 'zoomp__frame zoomp__frame--hero'
										: 'zoomp__frame'
								}
								style={FRAMES[index]}
							>
								<img
									className="zoomp__img"
									src={photo.src}
									alt={photo.caption}
									draggable={false}
									onError={hideBrokenImage}
								/>
							</div>
						</MotionDiv>
					),
				)}
				<MotionDiv className="zoomp__veil" style={ { opacity: veilOpacity } }>
					<MotionDiv className="zoomp__line" style={ { scale: lineScale } }>
						{CLOSING_LINE}
					</MotionDiv>
				</MotionDiv>
			</div>
		</div>
	)
}