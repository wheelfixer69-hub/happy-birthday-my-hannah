import { type ReactElement, type ReactNode } from 'react'
import { Reveal } from './motion/Reveal'

type ManifestoProps = {
	kicker: string
	children: ReactNode
	/** First interstitial leans left; the later one mirrors right. */
	variant?: 'overture' | 'bridge'
}

/**
 * Quiet poetic pause between chapters — one line, soft halo, plenty of air.
 * Kept deliberately sparse so the scroll can breathe.
 */
export function Manifesto({
	kicker,
	children,
	variant = 'overture',
}: ManifestoProps): ReactElement {
	return (
		<section className={`scene manifesto manifesto--${variant}`}>
			<span className="manifesto__halo" aria-hidden="true" />
			<div className="manifesto__inner">
				<Reveal className="manifesto__kicker">{kicker}</Reveal>
				<Reveal className="manifesto__line" delay={0.1} y={18} blur={8} duration={1.15}>
					{children}
				</Reveal>
			</div>
		</section>
	)
}
