import { type ReactElement, type SyntheticEvent } from 'react'
import { content } from '../../../data/content'
import { assetUrl } from '../../../lib/assets'
import { RibbonBow } from '../../accents/RibbonBow'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Phase 1 — LOW: Scrap cluster near the vinyl; lyric + player stay primary.
 */
export function SongScrapCluster(): ReactElement {
	return (
		<div className="pin-exp pin-exp--song">
			<p className="pin-exp__note">
				Ticket / polaroid / ribbon garnish — vinyl remains the hero.
			</p>
			<div className="pin-song">
				<div className="pin-song__copy">
					<p className="pin-exp__chapter">[03] her song // on repeat</p>
					<p className="pin-song__lyric">&ldquo;{content.songLine}&rdquo;</p>
					<p className="pin-song__meta">
						{content.songTitle} · {content.songArtist}
					</p>
					<RibbonBow />
				</div>
				<div className="pin-song__stage">
					<figure className="pin-song__ticket" aria-hidden="true">
						<span>admit one</span>
						<span>{content.name.toLowerCase()}</span>
					</figure>
					<figure className="pin-song__polaroid" aria-hidden="true">
						<img src={content.polaroids[6]?.src} alt="" onError={hideBroken} />
					</figure>
					<img
						className="pin-song__vinyl"
						src={assetUrl('photos/vinyl-roses.png')}
						alt=""
						onError={hideBroken}
					/>
					<img
						src={assetUrl('accents/coquette-charm.png')}
						className="pin-song__charm"
						alt=""
						aria-hidden="true"
					/>
				</div>
			</div>
		</div>
	)
}
