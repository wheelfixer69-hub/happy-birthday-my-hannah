import { motion, type Transition } from 'framer-motion'
import type { ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type RevealTarget = {
	opacity: number
	y: number
	filter?: string
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

type RevealProps = {
	children: ReactNode
	className?: string
	delay?: number
	y?: number
	blur?: number
	duration?: number
	amount?: number
	once?: boolean
}

/**
 * The single reveal primitive for the whole site: a soft rise + blur-to-focus
 * as an element scrolls into view. Honors prefers-reduced-motion.
 */
export function Reveal({
	children,
	className,
	delay = 0,
	y = 28,
	blur = 10,
	duration = 1.1,
	amount = 0.3,
	once = true,
}: RevealProps) {
	const reduced = useReducedMotion()

	if (reduced) {
		return <div className={className}>{children}</div>
	}

	// Omit `filter` entirely when blur is 0. Even `filter: blur(0px)` on an
	// ancestor blanks webcam / WebGL canvases in Chromium.
	const from: RevealTarget =
		blur > 0
			? { opacity: 0, y, filter: 'blur(' + String(blur) + 'px)' }
			: { opacity: 0, y }
	const to: RevealTarget =
		blur > 0
			? { opacity: 1, y: 0, filter: 'blur(0px)' }
			: { opacity: 1, y: 0 }
	const viewport = { once, amount }
	const transition: Transition = { duration, delay, ease: EASE }

	return (
		<motion.div
			className={className}
			initial={from}
			whileInView={to}
			viewport={viewport}
			transition={transition}
		>
			{children}
		</motion.div>
	)
}
