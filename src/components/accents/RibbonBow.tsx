import type { ReactElement } from 'react'

type RibbonBowProps = {
	className?: string
	/** Quiet label under the bow (optional). */
	label?: string
}

/**
 * A small satin ribbon-bow divider for between sections.
 * Compact on purpose — a pause, not a billboard.
 */
export function RibbonBow({
	className = '',
	label,
}: RibbonBowProps): ReactElement {
	const classes = ['ribbon-bow', className].filter(Boolean).join(' ')

	return (
		<div className={classes} role="separator" aria-hidden={label ? undefined : true}>
			<span className="ribbon-bow__line" />
			<svg
				className="ribbon-bow__svg"
				viewBox="0 0 64 36"
				xmlns="http://www.w3.org/2000/svg"
				aria-hidden="true"
			>
				{/* left loop */}
				<path
					d="M32 14 C22 4, 6 6, 8 16 C6 26, 22 28, 32 18"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.2"
					strokeLinejoin="round"
				/>
				{/* right loop */}
				<path
					d="M32 14 C42 4, 58 6, 56 16 C58 26, 42 28, 32 18"
					fill="none"
					stroke="currentColor"
					strokeWidth="2.2"
					strokeLinejoin="round"
				/>
				{/* knot */}
				<circle cx="32" cy="16" r="3.4" fill="currentColor" />
				{/* tails */}
				<path
					d="M28 19 L22 32"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				/>
				<path
					d="M36 19 L42 32"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				/>
			</svg>
			<span className="ribbon-bow__line" />
			{label ? <p className="ribbon-bow__label">{label}</p> : null}
		</div>
	)
}
