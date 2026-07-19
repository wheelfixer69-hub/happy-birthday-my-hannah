import {
	useCallback,
	useEffect,
	useRef,
	type ReactElement,
} from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type SparkleTrailProps = {
	/** Master switch — keep off unless intentional. */
	enabled?: boolean
	/**
	 * Only emit particles while this selector’s element is in view.
	 * Ideal for scroll-heavy sections (heart collage, age, dive).
	 */
	activeIn?: string
	className?: string
}

type Particle = {
	el: HTMLSpanElement
	life: number
	vx: number
	vy: number
}

const POOL = 18
const SPAWN_MS = 48
const LIFE = 720

/**
 * Soft blush sparkle cursor trail. Toggleable; sleeps unless `enabled`
 * and (optionally) the target section is on screen. Honors reduced motion.
 */
export function SparkleTrail({
	enabled = false,
	activeIn,
	className = '',
}: SparkleTrailProps): ReactElement | null {
	const reduced = useReducedMotion()
	const rootRef = useRef<HTMLDivElement>(null)
	const poolRef = useRef<Particle[]>([])
	const cursor = useRef({ x: 0, y: 0, moved: false })
	const sectionVisible = useRef(!activeIn)
	const lastSpawn = useRef(0)
	const raf = useRef(0)

	const recycle = useCallback((p: Particle, x: number, y: number) => {
		p.life = LIFE
		p.vx = (Math.random() - 0.5) * 0.35
		p.vy = 0.15 + Math.random() * 0.45
		const size = 3 + Math.random() * 4
		const el = p.el
		el.style.width = `${size}px`
		el.style.height = `${size}px`
		el.style.left = `${x}px`
		el.style.top = `${y}px`
		el.style.opacity = '0.55'
		el.classList.toggle('sparkle-trail__dot--petal', Math.random() > 0.62)
		el.hidden = false
	}, [])

	useEffect(() => {
		if (!enabled || reduced) {
			return
		}

		const root = rootRef.current
		if (!root) {
			return
		}

		const particles: Particle[] = []
		for (let i = 0; i < POOL; i += 1) {
			const el = document.createElement('span')
			el.className = 'sparkle-trail__dot'
			el.hidden = true
			root.appendChild(el)
			particles.push({ el, life: 0, vx: 0, vy: 0 })
		}
		poolRef.current = particles

		let observer: IntersectionObserver | null = null
		if (activeIn) {
			const targets = Array.from(document.querySelectorAll(activeIn))
			if (targets.length > 0) {
				sectionVisible.current = false
				const visible = new Set<Element>()
				observer = new IntersectionObserver(
					(entries) => {
						for (const entry of entries) {
							if (entry.isIntersecting) {
								visible.add(entry.target)
							} else {
								visible.delete(entry.target)
							}
						}
						sectionVisible.current = visible.size > 0
					},
					{ threshold: 0.12 },
				)
				for (const target of targets) {
					observer.observe(target)
				}
			}
		}

		const onMove = (event: PointerEvent) => {
			cursor.current.x = event.clientX
			cursor.current.y = event.clientY
			cursor.current.moved = true
		}
		window.addEventListener('pointermove', onMove, { passive: true })

		const tick = (now: number) => {
			raf.current = requestAnimationFrame(tick)
			if (!sectionVisible.current || !cursor.current.moved) {
				return
			}

			if (now - lastSpawn.current > SPAWN_MS) {
				lastSpawn.current = now
				const idle = poolRef.current.find((p) => p.life <= 0)
				if (idle) {
					recycle(idle, cursor.current.x, cursor.current.y)
				}
			}

			const dt = 16
			for (const p of poolRef.current) {
				if (p.life <= 0) {
					continue
				}
				p.life -= dt
				const x = parseFloat(p.el.style.left) + p.vx * dt
				const y = parseFloat(p.el.style.top) + p.vy * dt
				p.el.style.left = `${x}px`
				p.el.style.top = `${y}px`
				const t = Math.max(p.life / LIFE, 0)
				p.el.style.opacity = String(0.1 + t * 0.45)
				if (p.life <= 0) {
					p.el.hidden = true
				}
			}
		}
		raf.current = requestAnimationFrame(tick)

		return () => {
			cancelAnimationFrame(raf.current)
			window.removeEventListener('pointermove', onMove)
			observer?.disconnect()
			for (const p of poolRef.current) {
				p.el.remove()
			}
			poolRef.current = []
		}
	}, [enabled, reduced, activeIn, recycle])

	if (!enabled || reduced) {
		return null
	}

	const classes = ['sparkle-trail', className].filter(Boolean).join(' ')
	return <div ref={rootRef} className={classes} aria-hidden="true" />
}
