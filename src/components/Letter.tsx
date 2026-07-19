import {
	useRef,
	type ElementType,
	type ReactNode,
	type SyntheticEvent,
} from 'react'
import {
	motion,
	useMotionValueEvent,
	useScroll,
	useTransform,
	type MotionValue,
} from 'framer-motion'
import { content } from '../data/content'
import { LiveCam } from './LiveCam'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MotionDiv = motion.div as ElementType

// vh of pinned scroll each beat of the letter gets.
const VH_PER_BEAT = 46

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

type SlideProps = {
	index: number
	count: number
	progress: MotionValue<number>
	className?: string
	children: ReactNode
}

/**
 * One beat of the letter. Fades + rises in for its slice of the pinned
 * scroll, holds while it is read, then drifts up and away as the next
 * beat arrives. The first beat is already visible when the scene pins;
 * the last one stays on the paper.
 */
function LetterSlide({
	index,
	count,
	progress,
	className,
	children,
}: SlideProps) {
	const start = index / count
	const end = (index + 1) / count
	const fade = (end - start) * 0.32
	const first = index === 0
	const last = index === count - 1

	const opacity = useTransform(
		progress,
		[start, start + fade, end - fade, end],
		[first ? 1 : 0, 1, 1, last ? 1 : 0],
	)
	const y = useTransform(
		progress,
		[start, start + fade, end - fade, end],
		[first ? 0 : 36, 0, 0, last ? 0 : -36],
	)
	const slideStyle = { opacity, y }

	return (
		<MotionDiv
			className={className ? 'letter__slide ' + className : 'letter__slide'}
			style={slideStyle}
		>
			{children}
		</MotionDiv>
	)
}

/**
 * Scrollytelling letter: the scene pins for a few screens and the letter
 * is read one beat at a time on the same sheet of paper, next to the live
 * portrait. Honors prefers-reduced-motion with a plain stacked letter.
 */
export function Letter() {
	const reduced = useReducedMotion()
	const ref = useRef<HTMLElement>(null)
	const beatCount = content.letter.length + 1
	console.log('[Letter content]', {
		letter: content.letter,
		name: content.name,
		letterSignoff: content.letterSignoff,
		polaroidsCount: content.polaroids?.length,
		beatCount,
	})

	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ['start start', 'end end'],
	})
	useMotionValueEvent(scrollYProgress, 'change', (value) => {
		console.log('[Letter scrollYProgress]', value)
	})
	const progressStyle = { scaleY: scrollYProgress }
	const sectionStyle = { height: String(beatCount * VH_PER_BEAT + 100) + 'vh' }

	const decos = (
		<>
			<img
				src="/accents/coquette/butterfly.png"
				className="cq-deco cq-butterfly-letter cq-deco--drift"
				aria-hidden="true"
				alt=""
			/>
			<img
				src="/accents/coquette/flowers.png"
				className="cq-deco cq-flowers-letter cq-deco--drift-slow"
				aria-hidden="true"
				alt=""
			/>
			<img
				src="/accents/coquette-sparkle-dust.png"
				className="cq-deco cq-dust-letter"
				aria-hidden="true"
				alt=""
			/>
			<img
				src="/accents/coquette-garland.png"
				className="cq-deco cq-garland-letter"
				aria-hidden="true"
				alt=""
			/>
		</>
	)

	const peeks = (
		<>

			<figure className="letter__peek letter__peek--back" aria-hidden="true">
				<img src={content.polaroids[12]?.src} alt="" onError={hideBroken} />
			</figure>

		</>
	)

	const head = (
		<div className="letter__head">
			<p className="chapter letter__chapter">I — The letter</p>
			<p className="letter__eyebrow">Dear {content.name},</p>
		</div>
	)

	/*
	  LiveCam stays outside Reveal / any CSS filter ancestor —
	  filter (even blur(0)) blanks the webcam canvas in Chromium.
	*/
	const portrait = (
		<div className="letter__portrait">
			<div className="letter__portrait-stage">
				<img
					src="/accents/happy.png"
					className="letter__balloon letter__balloon--happy"
					alt=""
					aria-hidden="true"
				/>
				<div className="letter__cam">
					<div className="letter__cam-screen">
						<LiveCam
							gridCols={32}
							gridRows={32}
							maxElevation={14}
							monochromeColor="#d480bb"
							backgroundColor="#1f1026"
							gapRatio={0.12}
							darken={0.06}
							className="letter__cam-grid"
						/>
					</div>
					<img
						src="/accents/coquette-cam-frame-v2.png"
						className="letter__cam-frame"
						alt=""
						aria-hidden="true"
					/>
				</div>
				<img
					src="/accents/birthday.png"
					className="letter__balloon letter__balloon--birthday"
					alt=""
					aria-hidden="true"
				/>
			</div>
			<p className="letter__portrait-caption">
				here &amp; now — {content.name}, today
			</p>
		</div>
	)

	if (reduced) {
		return (
			<section className="scene letter">
				{decos}
				<div className="letter__layout">
					<div className="letter__paper">
						{peeks}
						<article className="letter__body">
							{head}
							<div className="letter__static">
								{content.letter.map((para, index) => (
									<p className="letter__para" key={index}>
										{para}
									</p>
								))}
							</div>
							<div className="letter__flourish" aria-hidden="true" />
							{content.letterSignoff ? (
								<p className="letter__signoff">{content.letterSignoff}</p>
							) : null}
							<img
								src="/accents/coquette/kiss.png"
								className="letter__kiss"
								aria-hidden="true"
								alt=""
							/>
						</article>
					</div>
					{portrait}
				</div>
			</section>
		)
	}

	return (
		<section
			className="scene letter letter--pinned"
			ref={ref}
			style={sectionStyle}
		>
			<div className="letter__sticky">
				{decos}
				<div className="letter__layout">
					<div className="letter__paper">
						{peeks}
						<article className="letter__body">
							{head}
							<div className="letter__slides">
								{content.letter.map((para, index) => (
									<LetterSlide
										key={index}
										index={index}
										count={beatCount}
										progress={scrollYProgress}
									>
										<p className="letter__para">{para}</p>
									</LetterSlide>
								))}
								<LetterSlide
									index={beatCount - 1}
									count={beatCount}
									progress={scrollYProgress}
									className="letter__slide--signoff"
								>
									<div className="letter__flourish" aria-hidden="true" />
									{content.letterSignoff ? (
										<p className="letter__signoff">{content.letterSignoff}</p>
									) : null}
								</LetterSlide>
							</div>
							<MotionDiv
								className="letter__progress"
								style={progressStyle}
								aria-hidden="true"
							/>
							<img
								src="/accents/coquette/kiss.png"
								className="letter__kiss"
								aria-hidden="true"
								alt=""
							/>
						</article>
					</div>
					{portrait}
				</div>
			</div>
		</section>
	)
}