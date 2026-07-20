import { type ReactElement } from 'react'
import { content } from '../../../data/content'
import { assetUrl } from '../../../lib/assets'
import { RibbonBow } from '../../accents/RibbonBow'

/**
 * Phase 1 — LOW: Single tucked memento / bow near the wish — keep calm.
 */
export function ClosingTuck(): ReactElement {
	return (
		<div className="pin-exp pin-exp--closing">
			<p className="pin-exp__note">
				Quiet garnish only — wish orb remains the single interaction.
			</p>
			<div className="pin-closing">
				<img
					src={assetUrl('accents/coquette-moon.png')}
					className="pin-closing__moon"
					alt=""
					aria-hidden="true"
				/>
				<img
					src={assetUrl('accents/coquette/bow.png')}
					className="pin-closing__bow"
					alt=""
					aria-hidden="true"
				/>
				<figure className="pin-closing__tuck" aria-hidden="true">
					<img src={content.polaroids[10]?.src} alt="" />
				</figure>
				<p className="pin-exp__chapter">[05] one last thing // make a wish</p>
				<p className="pin-closing__line">{content.closingLine}</p>
				<button type="button" className="pin-closing__orb" aria-label={content.closingHint}>
					<span />
				</button>
				<p className="pin-closing__hint">{content.closingHint}</p>
				<RibbonBow label="always" />
			</div>
		</div>
	)
}
