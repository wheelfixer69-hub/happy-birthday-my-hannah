import { type ReactElement, type SyntheticEvent } from 'react'
import { content } from '../../../data/content'
import { assetUrl } from '../../../lib/assets'
import { RibbonBow } from '../../accents/RibbonBow'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Phase 1 — MED: Letter column scrap layer only (no LiveCam densify).
 * Polaroid peek + tape + accents around the prose.
 */
export function LetterScraps(): ReactElement {
	return (
		<div className="pin-exp pin-exp--letter">
			<p className="pin-exp__note">
				Camera chrome left alone (audit camera gating first). Density is paper /
				scrap only.
			</p>
			<div className="pin-letter">
				<figure className="pin-letter__peek" aria-hidden="true">
					<img src={content.polaroids[5]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-letter__peek pin-letter__peek--back" aria-hidden="true">
					<img src={content.polaroids[12]?.src} alt="" onError={hideBroken} />
				</figure>
				<img
					src={assetUrl('accents/coquette/kiss.png')}
					className="pin-letter__kiss"
					alt=""
					aria-hidden="true"
				/>
				<img
					src={assetUrl('accents/coquette-garland.png')}
					className="pin-letter__garland"
					alt=""
					aria-hidden="true"
				/>

				<article className="pin-letter__card">
					<p className="pin-exp__chapter">I — The letter</p>
					<p className="pin-letter__dear">Dear {content.name},</p>
					{content.letter.map((para, index) => (
						<p key={index} className="pin-letter__para">
							{para}
						</p>
					))}
					{content.letterSignoff ? (
						<p className="pin-letter__signoff">{content.letterSignoff}</p>
					) : null}
					<RibbonBow />
					<div className="pin-letter__cam-stub" aria-hidden="true">
						<span>cam slot · leave as-is in Phase 1</span>
					</div>
				</article>
			</div>
		</div>
	)
}
