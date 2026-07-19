import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

export interface ParallaxOptions {
	/** Fraction of the viewport height the layer drifts across the scroll. */
	speed?: number
	/** GSAP scrub value: how lazily the motion follows the scroll. */
	scrub?: number | boolean
}

/**
 * Returns a ref that applies a scroll-linked vertical drift to an element.
 * Generic over the element type so refs stay strongly typed.
 */
export function useParallax<T extends HTMLElement = HTMLDivElement>(
	options: ParallaxOptions = {},
) {
	const { speed = 0.4, scrub = 1.8 } = options
	const ref = useRef<T>(null)
	const reduced = useReducedMotion()

	useEffect(() => {
		const element = ref.current
		if (!element || reduced) {
			return
		}

		const distance = window.innerHeight * speed

		const animation = gsap.to(element, {
			y: distance,
			ease: 'none',
			scrollTrigger: {
				trigger: element,
				start: 'top bottom',
				end: 'bottom top',
				scrub,
			},
		})

		return () => {
			animation.scrollTrigger?.kill()
			animation.kill()
		}
	}, [speed, scrub, reduced])

	return ref
}
