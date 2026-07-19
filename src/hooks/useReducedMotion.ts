import { useEffect, useState } from 'react'

/**
 * Tracks the user's prefers-reduced-motion setting.
 * When true, callers should skip smooth scrolling and parallax.
 */
export function useReducedMotion(): boolean {
	const [reduced, setReduced] = useState<boolean>(false)

	useEffect(() => {
		const query = window.matchMedia('(prefers-reduced-motion: reduce)')
		setReduced(query.matches)

		const handler = (event: MediaQueryListEvent): void => {
			setReduced(event.matches)
		}

		query.addEventListener('change', handler)
		return () => query.removeEventListener('change', handler)
	}, [])

	return reduced
}
