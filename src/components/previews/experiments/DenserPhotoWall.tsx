import { type ReactElement, type SyntheticEvent } from 'react'
import { content } from '../../../data/content'
import { assetUrl } from '../../../lib/assets'
import { RibbonBow } from '../../accents/RibbonBow'
import { ScallopFrame } from '../../accents/ScallopFrame'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Phase 1 — HIGH: PhotoWall as a dense Pinterest-like board.
 * Varied sizes, rotations, overlap, scallop + tape, tucked polaroids.
 * Additive density for PhotoWall. Mirrored into production PhotoWall;
 * this lab copy stays for isolated tweaking.
 */
export function DenserPhotoWall(): ReactElement {
	const moments = content.photos
	const tuck = content.polaroids

	return (
		<div className="pin-exp pin-exp--photowall">
			<div className="pin-exp__head">
				<p className="pin-exp__chapter">II — Moments · lab denser board</p>
				<h2 className="pin-exp__title">the ones I keep</h2>
				<p className="pin-exp__note">
					Additive density: same four chapter moments, plus tucked polaroids and
					lace frames. Production PhotoWall is unchanged.
				</p>
				<RibbonBow label="atelier board" />
			</div>

			<div className="pin-board" aria-label="Denser photo board experiment">
				{/* Tall hero moment */}
				<figure className="pin-board__card pin-board__card--tall pin-board__card--rot-a">
					<span className="pin-board__tape" aria-hidden="true" />
					<div className="pin-board__mat">
						<img
							src={moments[0]?.src}
							alt={moments[0]?.caption ?? ''}
							onError={hideBroken}
						/>
					</div>
					<figcaption>{moments[0]?.caption}</figcaption>
				</figure>

				{/* Wide pearl */}
				<figure className="pin-board__card pin-board__card--wide pin-board__card--rot-b">
					<span className="pin-board__tape pin-board__tape--pearl" aria-hidden="true" />
					<div className="pin-board__mat">
						<img
							src={moments[1]?.src}
							alt={moments[1]?.caption ?? ''}
							onError={hideBroken}
						/>
					</div>
					<figcaption>{moments[1]?.caption}</figcaption>
				</figure>

				{/* Scalloped lace */}
				<figure className="pin-board__card pin-board__card--scallop pin-board__card--rot-c">
					<ScallopFrame className="pin-board__scallop">
						<img
							src={moments[2]?.src}
							alt={moments[2]?.caption ?? ''}
							onError={hideBroken}
						/>
					</ScallopFrame>
					<figcaption>{moments[2]?.caption}</figcaption>
				</figure>

				{/* Square stamp */}
				<figure className="pin-board__card pin-board__card--square pin-board__card--rot-d">
					<span className="pin-board__stamp" aria-hidden="true" />
					<div className="pin-board__mat">
						<img
							src={moments[3]?.src}
							alt={moments[3]?.caption ?? ''}
							onError={hideBroken}
						/>
					</div>
					<figcaption>{moments[3]?.caption}</figcaption>
				</figure>

				{/* Tucked polaroids — peripheral pins */}
				<figure className="pin-board__tuck pin-board__tuck--1" aria-hidden="true">
					<img src={tuck[2]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-board__tuck pin-board__tuck--2" aria-hidden="true">
					<img src={tuck[7]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-board__tuck pin-board__tuck--3" aria-hidden="true">
					<img src={tuck[14]?.src} alt="" onError={hideBroken} />
				</figure>
				<figure className="pin-board__tuck pin-board__tuck--4" aria-hidden="true">
					<img src={tuck[20]?.src} alt="" onError={hideBroken} />
				</figure>

				<img
					src={assetUrl('accents/coquette/bow.png')}
					className="pin-board__deco pin-board__deco--bow"
					alt=""
					aria-hidden="true"
				/>
				<img
					src={assetUrl('accents/coquette/butterfly.png')}
					className="pin-board__deco pin-board__deco--fly"
					alt=""
					aria-hidden="true"
				/>
			</div>
		</div>
	)
}
