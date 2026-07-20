import { type ReactElement, type SyntheticEvent } from 'react'
import { content } from '../../../data/content'
import { assetUrl } from '../../../lib/assets'
import { RibbonBow } from '../../accents/RibbonBow'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Phase 1 — LOW: Post-zoom landing garnish only — small tilted scraps
 * around the memento. Does not touch the name-knockout zoom path.
 */
export function HeroLandingGarnish(): ReactElement {
	return (
		<div className="pin-exp pin-exp--hero">
			<p className="pin-exp__note">
				Density at the handoff after zoom — first viewport / knockout stay clear.
			</p>
			<div className="pin-hero">
				<figure className="pin-hero__scrap pin-hero__scrap--1" aria-hidden="true">
					<img src={content.polaroids[0]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-hero__scrap pin-hero__scrap--2" aria-hidden="true">
					<img src={content.polaroids[8]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-hero__scrap pin-hero__scrap--3" aria-hidden="true">
					<img src={content.polaroids[18]?.src} alt="" onError={hideBroken} />
				</figure>
				<img
					src={assetUrl('accents/coquette/butterfly.png')}
					className="pin-hero__fly"
					alt=""
					aria-hidden="true"
				/>

				<div className="pin-hero__card">
					<img
						src={assetUrl('photos/hero-hannah.png')}
						alt=""
						onError={hideBroken}
					/>
					<p className="pin-hero__caption">first memento</p>
				</div>

				<div className="pin-hero__intro">
					<p className="pin-hero__kicker">[00] first memento</p>
					<p className="pin-hero__title">Sweet birthday messages</p>
					<p className="pin-hero__script">the story starts with her</p>
					<p className="pin-hero__wish">
						{content.heroIntro} · {content.name}
					</p>
					<RibbonBow />
				</div>
			</div>
		</div>
	)
}
