import {
	useEffect,
	useMemo,
	useState,
	type ElementType,
	type SyntheticEvent,
} from 'react'
import { motion } from 'framer-motion'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'
import { useReducedMotion } from '../hooks/useReducedMotion'

const MotionDiv = motion.div as ElementType

const GLYPHS = ['\u2665', '\u2740', '\u273f', '\u2726', '\u2661', '\u2741']

const PHRASES: Array<[number, string]> = [
	[0, 'wrapping your gift\u2026'],
	[28, 'tying the ribbons\u2026'],
	[52, 'sprinkling rose petals\u2026'],
	[76, 'sealing it with a kiss\u2026'],
	[100, 'happy birthday, pretty girl'],
]

type Petal = {
	left: number
	delay: number
	duration: number
	size: number
	glyph: string
	tint: number
}

const hideBroken = (event: SyntheticEvent<HTMLImageElement>) => {
	event.currentTarget.style.display = 'none'
}

export function Preloader({ onComplete }: { onComplete: () => void }) {
	const reduced = useReducedMotion()
	const [progress, setProgress] = useState(0)

	const prettyName =
		content.name.charAt(0).toUpperCase() + content.name.slice(1).toLowerCase()

	const petals = useMemo<Petal[]>(
		() =>
			Array.from({ length: 18 }, (_, i) => ({
				left: 3 + Math.random() * 94,
				delay: Math.random() * 4.5,
				duration: 5.5 + Math.random() * 5,
				size: 0.65 + Math.random() * 0.9,
				glyph: GLYPHS[i % GLYPHS.length],
				tint: i % 3,
			})),
		[],
	)

	// lock the page while the curtain is up (Lenis + native fallback)
	useEffect(() => {
		const html = document.documentElement
		const prevOverflow = html.style.overflow
		html.style.overflow = 'hidden'
		const timer = window.setTimeout(() => {
			;(window as unknown as Window & { lenis?: { stop: () => void } }).lenis?.stop()
		}, 0)
		return () => {
			window.clearTimeout(timer)
			html.style.overflow = prevOverflow
			;(window as unknown as Window & { lenis?: { start: () => void } }).lenis?.start()
		}
	}, [])

	// sweet fake progress that slows down near the end
	useEffect(() => {
		if (reduced) {
			setProgress(100)
			return
		}
		const tick = window.setInterval(() => {
			setProgress((p) => {
				if (p >= 100) return 100
				const step =
					p < 55
						? 2 + Math.random() * 4
						: p < 85
							? 1 + Math.random() * 2.4
							: 0.4 + Math.random() * 1.4
				return Math.min(100, p + step)
			})
		}, 90)
		return () => window.clearInterval(tick)
	}, [reduced])

	// linger a beat on 100% so the kiss lands, then lift the curtain
	useEffect(() => {
		if (progress < 100) return
		const timer = window.setTimeout(onComplete, reduced ? 900 : 800)
		return () => window.clearTimeout(timer)
	}, [progress, reduced, onComplete])

	const phrase = PHRASES.reduce(
		(current, [at, text]) => (progress >= at ? text : current),
		PHRASES[0][1],
	)

	const count = Math.floor(progress)

	return (
		<MotionDiv
			className='preloader'
			role='status'
			aria-label='Loading'
			exit={{ y: '-100%' }}
			transition={{ duration: 1, ease: [0.785, 0.135, 0.15, 0.86] }}
		>
			{!reduced && (
				<div className='preloader__petals' aria-hidden='true'>
					{petals.map((petal, i) => (
						<span
							key={i}
							className={'preloader__petal preloader__petal--t' + petal.tint}
							style={{
								left: petal.left + '%',
								fontSize: petal.size + 'em',
								animationDelay: petal.delay + 's',
								animationDuration: petal.duration + 's',
							}}
						>
							{petal.glyph}
						</span>
					))}
				</div>
			)}
			<img
				className='preloader__flowers preloader__flowers--bl'
				src={assetUrl('accents/coquette/flowers.png')}
				alt=''
				onError={hideBroken}
			/>
			<img
				className='preloader__flowers preloader__flowers--tr'
				src={assetUrl('accents/coquette/flowers.png')}
				alt=''
				onError={hideBroken}
			/>
			<div className='preloader__dust-layer' aria-hidden='true'>
				<img
					className='preloader__dust'
					src={assetUrl('accents/coquette-sparkle-dust.png')}
					alt=''
					onError={hideBroken}
				/>
			</div>
			<div className='preloader__card'>
				<img
					className='preloader__butterfly'
					src={assetUrl('accents/coquette/butterfly.png')}
					alt=''
					onError={hideBroken}
				/>
				<p className='preloader__eyebrow'>a little something for</p>
				<p className='preloader__name'>{prettyName}</p>
				<p className='preloader__count' aria-hidden='true'>
					{count}
					<span className='preloader__pct'>%</span>
				</p>
				<div className='preloader__ribbon' aria-hidden='true'>
					<span
						className='preloader__ribbon-fill'
						style={{ width: progress + '%' }}
					/>
					<span
						className='preloader__ribbon-heart'
						style={{ left: 'min(' + progress + '%, calc(100% - 0.4em))' }}
					>
						{'\u2665'}
					</span>
				</div>
				<p className='preloader__phrase'>{phrase}</p>
				<img
					className={
						progress >= 100
							? 'preloader__kiss preloader__kiss--on'
							: 'preloader__kiss'
					}
					src={assetUrl('accents/coquette/kiss.png')}
					alt=''
					onError={hideBroken}
				/>
			</div>
		</MotionDiv>
	)
}
