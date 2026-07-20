import { type SyntheticEvent } from 'react'
import { content } from '../data/content'
import { assetUrl } from '../lib/assets'
import { Reveal } from './motion/Reveal'
import { ScallopFrame } from './accents/ScallopFrame'
import { RibbonBow } from './accents/RibbonBow'

const hideBroken = (event: SyntheticEvent<HTMLImageElement>): void => {
	event.currentTarget.style.visibility = 'hidden'
}

/**
 * Moments — Pinterest-dense board of her four chapter photos plus tucked
 * polaroids. Same story beat, richer visual surface.
 */
export function PhotoWall() {
	const moments = content.photos
	const tuck = content.polaroids

	return (
		<section className="scene gallery">
			<img
				src={assetUrl('accents/coquette/butterfly.png')}
				className="cq-deco cq-butterfly-gallery cq-deco--drift"
				aria-hidden="true"
				alt=""
			/>
			<img
				src={assetUrl('accents/coquette/flowers.png')}
				className="cq-deco cq-flowers-gallery cq-deco--drift-slow"
				aria-hidden="true"
				alt=""
			/>
			<img
				src={assetUrl('accents/coquette/bow.png')}
				className="cq-deco cq-bow-gallery"
				aria-hidden="true"
				alt=""
			/>
			<img
				src={assetUrl('accents/coquette-sparkle-dust.png')}
				className="cq-deco cq-dust-gallery"
				aria-hidden="true"
				alt=""
			/>

			<Reveal className="gallery__head">
				<p className="chapter">II — Moments</p>
				<h2 className="gallery__title">light and hope, wherever you go</h2>
				<RibbonBow />
			</Reveal>

			<div className="pin-board gallery__board" aria-label="Moments photo board">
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
		</section>
	)
}
