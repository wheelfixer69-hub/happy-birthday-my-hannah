import { useEffect, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

interface SmoothScrollProviderProps {
	children: ReactNode
}

/**
 * Wraps the app in Lenis smooth scrolling and wires it to GSAP's ticker so
 * ScrollTrigger and Lenis stay in sync. Disabled when reduced motion is on.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
	const reduced = useReducedMotion()

	useEffect(() => {
		if (reduced) {
			return
		}

		const lenis = new Lenis({
			lerp: 0.065,
			wheelMultiplier: 0.78,
			smoothWheel: true,
		})

		// Expose for the navbar's smooth anchor scrolling.
		;(window as unknown as { lenis?: Lenis }).lenis = lenis

		lenis.on('scroll', ScrollTrigger.update)

		const update = (time: number): void => {
			// GSAP ticker time is in seconds; Lenis expects milliseconds.
			lenis.raf(time * 1000)
		}

		gsap.ticker.add(update)
		gsap.ticker.lagSmoothing(0)

		return () => {
			gsap.ticker.remove(update)
			lenis.destroy()
			;(window as unknown as { lenis?: Lenis }).lenis = undefined
		}
	}, [reduced])

	return <>{children}</>
}
