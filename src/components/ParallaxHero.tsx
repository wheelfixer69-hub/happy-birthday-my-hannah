import { useEffect, useRef } from 'react'
import { motion, type Transition, type TargetAndTransition } from 'framer-motion'
import type { CSSProperties, ElementType } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useParallax } from '../hooks/useParallax'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'

gsap.registerPlugin(ScrollTrigger)

// ==== ZOOM KNOBS ==============================================
// How far the camera zooms through the letters. Bigger = deeper.
const MAX_SCALE = 90
// Point the camera dives toward, in viewBox units (0..1000 x 0..560).
const ZOOM_X = 500
const ZOOM_Y = 300
// Caption on the memento card the photo settles into.
const CARD_CAPTION = ''
// ==============================================================

const bloom = (url: string): CSSProperties => ({ backgroundImage: 'url(' + url + ')' })

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

// TS2590 guard: this project's strict config makes motion.* JSX explode
// into a union type that is too complex. Aliasing as ElementType fixes it.
const MotionP = motion.p as ElementType
const MotionH1 = motion.h1 as ElementType
const MotionDiv = motion.div as ElementType

const introFrom: TargetAndTransition = { opacity: 0, y: 16, filter: 'blur(8px)' }
const nameFrom: TargetAndTransition = { opacity: 0, y: 30, filter: 'blur(14px)' }
const wishFrom: TargetAndTransition = { opacity: 0, filter: 'blur(8px)' }
const focusTo: TargetAndTransition = { opacity: 1, y: 0, filter: 'blur(0px)' }
const wishTo: TargetAndTransition = { opacity: 1, filter: 'blur(0px)' }
const hidden: TargetAndTransition = { opacity: 0 }
const shown: TargetAndTransition = { opacity: 1 }

const introT: Transition = { duration: 1.1, delay: 0.2, ease: EASE }
const nameT: Transition = { duration: 1.6, delay: 0.45, ease: EASE }
const wishT: Transition = { duration: 1.4, delay: 1.2, ease: EASE }
const scrollT: Transition = { duration: 1, delay: 2 }

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const seg = (p: number, a: number, b: number): number => clamp01((p - a) / (b - a))
const smooth = (t: number): number => t * t * (3 - 2 * t)

/**
 * Overture with a zoom-through handoff. The hero opens as before, then on
 * scroll the name becomes a knockout in an ink plate: her photo appears
 * through the letterforms, the camera zooms through the letters until the
 * photo fills the screen -- and then the photo settles into a framed
 * memento card with a handwritten caption, handing the story to the next
 * section.
 */
export function ParallaxHero() {
	const bloomLeft = useParallax<HTMLDivElement>({ speed: 0.18 })
	const bloomRight = useParallax<HTMLDivElement>({ speed: 0.28 })
	const wrapperRef = useRef<HTMLDivElement | null>(null)
	const chromeRef = useRef<HTMLDivElement | null>(null)
	const cardRef = useRef<HTMLDivElement | null>(null)
	const landingRef = useRef<HTMLDivElement | null>(null)
	const captionRef = useRef<HTMLParagraphElement | null>(null)
	const plateRef = useRef<SVGSVGElement | null>(null)
	const groupRef = useRef<SVGGElement | null>(null)
	const reduced = useReducedMotion()

	useEffect(() => {
		if (reduced) return
		const wrapper = wrapperRef.current
		const chrome = chromeRef.current
		const card = cardRef.current
		const landing = landingRef.current
		const caption = captionRef.current
		const plate = plateRef.current
		const group = groupRef.current
		if (!wrapper || !chrome || !card || !landing || !caption || !plate || !group) return

		const apply = (p: number): void => {
			const vw = window.innerWidth
			const vh = window.innerHeight
			const cw = card.offsetWidth || 1
			const ch = card.offsetHeight || 1
			// Scale needed for the memento card to cover the whole viewport.
			const cover = Math.max(vw / cw, vh / ch) * 1.02

			// 1. Original hero blinks out.
			gsap.set(chrome, { opacity: 1 - seg(p, 0.02, 0.08) })

			// 2. Ink plate with her name knocked out; photo behind it.
			const plateIn = seg(p, 0.06, 0.13)
			const plateOut = 1 - seg(p, 0.56, 0.66)
			gsap.set(plate, { opacity: Math.min(plateIn, plateOut) })

			// 3. Camera dives through the letterforms.
			const zoomP = seg(p, 0.13, 0.6)
			gsap.set(group, {
				scale: Math.pow(MAX_SCALE, zoomP),
				svgOrigin: ZOOM_X + ' ' + ZOOM_Y,
			})

			// 4. Photo covers the screen during the dive (with a slow drift),
			// holds, then settles into the framed memento card.
			const drift = 1.1 - 0.1 * zoomP
			const settle = smooth(seg(p, 0.72, 0.92))
			const full = cover * drift
			const scale = full + (1 - full) * settle
			// On wide screens the card lands right-of-center, opening the left
			// side for the intro text. 0.18 = how far right (fraction of vw).
			const shift = vw >= 900 ? vw * 0.18 : 0
			gsap.set(card, {
				xPercent: -50,
				yPercent: -50,
				x: shift * settle,
				scale,
				borderRadius: (24 * settle).toFixed(1) + 'px',
				opacity: seg(p, 0.06, 0.14),
			})

			// 5. The caption signs the memento.
			gsap.set(caption, { opacity: seg(p, 0.86, 0.97) })

			// 6. The landing composition (intro text + negative-space magic)
			// rises in as the card settles.
			gsap.set(landing, { opacity: settle, y: 26 * (1 - settle) })
		}

		const trigger = ScrollTrigger.create({
			trigger: wrapper,
			start: 'top top',
			end: 'bottom bottom',
			onUpdate: (self) => apply(self.progress),
		})

		apply(0)

		return () => trigger.kill()
	}, [reduced])

	return (
		<div ref={wrapperRef} className={reduced ? 'hero-zoom hero-zoom--static' : 'hero-zoom'}>
			<section className="scene hero hero--zoom">
				<div ref={landingRef} className="hz__landing" aria-hidden="true">
				<div className="hz__aura" />
				<span className="hz__spark hz__spark--1" />
				<span className="hz__spark hz__spark--2" />
				<span className="hz__spark hz__spark--3" />
				<span className="hz__spark hz__spark--4" />
				<figure className="hz__scrap hz__scrap--1">
					<img src={content.polaroids[0]?.src} alt="" />
				</figure>
				<figure className="hz__scrap hz__scrap--2">
					<img src={content.polaroids[8]?.src} alt="" />
				</figure>
				<figure className="hz__scrap hz__scrap--3">
					<img src={content.polaroids[18]?.src} alt="" />
				</figure>
				<div className="hz__intro">
					<p className="hz__intro-kicker">[00] first memento</p>
					<p className="hz__intro-title">Sweet birthday messages</p>
					<p className="hz__intro-script">the story starts with her</p>
				</div>
			</div>
				<div ref={cardRef} className="hz__photo-card" aria-hidden="true">
					<img src={assetUrl('photos/hero-hannah.png')} alt="" />
					<p ref={captionRef} className="hz__photo-caption">
						{CARD_CAPTION}
					</p>
				</div>

				<div ref={chromeRef} className="hz__chrome">
					<div className="hero__atmosphere" aria-hidden="true">
						<div
							ref={bloomLeft}
							className="hero__bloom hero__bloom--left"
							style={bloom(assetUrl('layers/layer-2-bloom.png'))}
						/>
						<div
							ref={bloomRight}
							className="hero__bloom hero__bloom--right"
							style={bloom(assetUrl('layers/layer-2-bloom.png'))}
						/>
						<div className="hero__vignette" />
						<img
							src={assetUrl('accents/coquette/butterfly.png')}
							className="cq-deco cq-butterfly-hero cq-deco--drift"
							alt=""
						/>
						<img
							src={assetUrl('accents/coquette/flowers.png')}
							className="cq-deco cq-flowers-hero cq-deco--drift-slow"
							alt=""
						/>
						<img
							src={assetUrl('accents/coquette-sparkle-dust.png')}
							className="cq-deco cq-dust-hero"
							alt=""
						/>
						<img
							src={assetUrl('accents/coquette/bow.png')}
							className="cq-deco cq-bow-hero"
							alt=""
						/>
						<span className="hero__motes" />
					</div>

					<div className="hero__content">
						<MotionP className="chapter hero__intro" initial={introFrom} animate={focusTo} transition={introT}>
							{content.heroIntro}
						</MotionP>

						<MotionH1 className="hero__name" initial={nameFrom} animate={focusTo} transition={nameT}>
							{content.name}
						</MotionH1>

						<MotionP className="hero__wish" initial={wishFrom} animate={wishTo} transition={wishT}>
							{content.heroWish}
						</MotionP>
					</div>

					<MotionDiv className="hero__scroll" aria-hidden="true" initial={hidden} animate={shown} transition={scrollT}>
						<span className="hero__scroll-label">scroll</span>
						<span className="hero__scroll-line" />
					</MotionDiv>
				</div>

				<svg
					ref={plateRef}
					className="hz__plate"
					viewBox="0 0 1000 560"
					preserveAspectRatio="xMidYMid slice"
					aria-hidden="true"
				>
					<defs>
						<mask id="hz-name-mask">
							<rect x="-4000" y="-4000" width="9000" height="9000" fill="#fff" />
							<text x="500" y="340" textAnchor="middle" className="hz__plate-text" fill="#000">
								{content.name}
							</text>
						</mask>
					</defs>
					<g ref={groupRef}>
						<rect
							x="-4000"
							y="-4000"
							width="9000"
							height="9000"
							className="hz__plate-ink"
							mask="url(#hz-name-mask)"
						/>
					</g>
				</svg>
			</section>
		</div>
	)
}
