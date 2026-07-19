import type { CSSProperties, ReactElement, ReactNode } from 'react'

type ScallopFrameProps = {
	children: ReactNode
	className?: string
	/** Soft inset padding around the masked media. */
	style?: CSSProperties
}

/** SVG scallop silhouette used as a CSS mask (lace photo corner). */
const SCALLOP_MASK = `url("data:image/svg+xml,${encodeURIComponent(
	`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>
		<path fill='black' d='
			M6,10
			Q10,6 14,10 Q18,6 22,10 Q26,6 30,10 Q34,6 38,10 Q42,6 46,10 Q50,6 54,10 Q58,6 62,10 Q66,6 70,10 Q74,6 78,10 Q82,6 86,10 Q90,6 94,10
			Q98,14 94,18 Q98,22 94,26 Q98,30 94,34 Q98,38 94,42 Q98,46 94,50 Q98,54 94,58 Q98,62 94,66 Q98,70 94,74 Q98,78 94,82 Q98,86 94,90
			Q90,94 86,90 Q82,94 78,90 Q74,94 70,90 Q66,94 62,90 Q58,94 54,90 Q50,94 46,90 Q42,94 38,90 Q34,94 30,90 Q26,94 22,90 Q18,94 14,90 Q10,94 6,90
			Q2,86 6,82 Q2,78 6,74 Q2,70 6,66 Q2,62 6,58 Q2,54 6,50 Q2,46 6,42 Q2,38 6,34 Q2,30 6,26 Q2,22 6,18 Q2,14 6,10
			Z'/>
	</svg>`,
)}")`

/**
 * Optional lace/scalloped edge mask for photo cards —
 * an alternative to square / rounded corners. Opt in via class usage.
 */
export function ScallopFrame({
	children,
	className = '',
	style,
}: ScallopFrameProps): ReactElement {
	const classes = ['scallop-frame', className].filter(Boolean).join(' ')
	const maskStyle: CSSProperties = {
		WebkitMaskImage: SCALLOP_MASK,
		maskImage: SCALLOP_MASK,
		WebkitMaskSize: '100% 100%',
		maskSize: '100% 100%',
		WebkitMaskRepeat: 'no-repeat',
		maskRepeat: 'no-repeat',
		WebkitMaskPosition: 'center',
		maskPosition: 'center',
		...style,
	}

	return (
		<div className={classes} style={maskStyle}>
			{children}
		</div>
	)
}
